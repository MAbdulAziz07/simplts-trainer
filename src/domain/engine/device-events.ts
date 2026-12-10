// Kejadian pada alat untuk satu sub-langkah: BMS memutus baterai, SCC rusak karena Voc PV, dan
// kWh meter rusak karena arus lebih (docs/MODEL_FISIKA.md §2.3, §4.5, §10.2).
import { BMS_CLOSED, bmsLimits, bmsStep, type BmsLimits } from '../components/bms';
import { externalBmsLimits } from '../components/bms-external';
import { busBmsIds } from './prepare-dc';
import type { Reading } from './types';
import type { SimEvent, SimFrame, SimState, StepOutcome } from './step-types';

interface GuardedPoint {
  id: string;
  limits: BmsLimits;
  reading: Pick<Reading, 'voltageV' | 'currentA'>;
}

/** BMS di dalam baterai: tegangan dan arus baterai itu sendiri. */
function internalBmsPoints(frame: SimFrame): GuardedPoint[] {
  return Object.entries(frame.point.batteries).flatMap(([id, reading]) => {
    const limits = bmsLimits(
      frame.solved.itemOf(id, 'battery')?.protection ?? { internalBms: false },
    );
    return limits ? [{ id, limits, reading }] : [];
  });
}

/**
 * BMS eksternal: tegangan dan arus bank baterai pada bus DC yang dilewatinya (terminal BAT/SIS di
 * net positif bus). BMS yang belum berada di bus mana pun tidak diperiksa.
 */
function externalBmsPoints(frame: SimFrame): GuardedPoint[] {
  const { topology } = frame;
  return topology.dcBuses.flatMap((bus) => {
    const point = frame.point.dcBuses.find((candidate) => candidate.id === bus.id);
    if (!point) return [];
    const reading = { voltageV: point.voltageV, currentA: point.batteryCurrentA };
    return busBmsIds(bus, topology).flatMap((id) => {
      const item = frame.solved.itemOf(id, 'bms');
      return item
        ? [{ id, limits: externalBmsLimits(item.electrical, item.protection), reading }]
        : [];
    });
  });
}

/**
 * Keadaan BMS (di dalam baterai dan eksternal) setelah `dtS`. BMS yang memutus karena tegangan
 * memblokir satu arah arus baterai (`toSolverState`) dan pulih sendiri (`bms-recover`); yang
 * memutus karena arus melepas semua kabelnya (`activeCircuit`) dan terkunci sampai direset.
 */
export function stepBms(frame: SimFrame, state: SimState, dtS: number): StepOutcome {
  const bmsById = { ...state.bmsById };
  const events: SimEvent[] = [];
  let instant = false;
  let transition = false;
  for (const { id, limits, reading } of [
    ...internalBmsPoints(frame),
    ...externalBmsPoints(frame),
  ]) {
    const previous = bmsById[id] ?? BMS_CLOSED;
    const next = bmsStep(limits, previous, reading.voltageV, reading.currentA, dtS);
    bmsById[id] = next;
    // Mulai atau berhentinya penghitung tunda juga dihitung per langkah dasar.
    transition ||=
      next.open !== previous.open || next.overCurrentS > 0 !== previous.overCurrentS > 0;
    if (next.open === previous.open) continue;
    const cause = next.open ? next.reason : previous.reason;
    instant ||= cause !== 'over-current';
    events.push({
      kind: next.open ? 'bms-cutoff' : 'bms-recover',
      timeS: state.timeS + dtS,
      componentId: id,
      ...(cause && { cause }),
      params: { voltageV: reading.voltageV, currentA: reading.currentA },
    });
  }
  return { state: { ...state, bmsById }, events, transition, instant };
}

/**
 * Alat yang rusak pada titik kerja ini: SCC dengan Voc array di atas batas × faktor galat, dan
 * kWh meter dengan arus di atas `overCurrentDamageA`. Rusak berlaku seketika.
 */
export function stepDeviceDamage(frame: SimFrame, state: SimState, dtS: number): StepOutcome {
  const events: SimEvent[] = [];
  const timeS = state.timeS + dtS;
  for (const [id, scc] of Object.entries(frame.point.sccs)) {
    if (scc.status !== 'damaged') continue;
    events.push({
      kind: 'component-damaged',
      timeS,
      componentId: id,
      cause: 'pv-overvoltage',
      params: { pvVoltageV: scc.pvVoltageV },
    });
  }
  for (const { id, item } of frame.topology.components) {
    if (item.category !== 'kwh-meter') continue;
    const currentA = frame.point.currentAByComponentId[id] ?? 0;
    if (currentA <= item.protection.overCurrentDamageA) continue;
    events.push({
      kind: 'component-damaged',
      timeS,
      componentId: id,
      cause: 'overcurrent',
      params: { currentA },
    });
  }
  const damaged = events.flatMap((event) => event.componentId ?? []);
  return {
    state: { ...state, damagedComponentIds: [...state.damagedComponentIds, ...damaged] },
    events,
    transition: events.length > 0,
    instant: events.length > 0,
  };
}
