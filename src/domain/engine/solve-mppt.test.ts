// SCC MPPT di solver: sumber arus ke bus (scc-terms.ts), bacaan, neraca daya, dan tahap isi
// (docs/MODEL_FISIKA.md §3.2, §12).
import { describe, expect, it } from 'vitest';
import { pair, place, wire } from '../circuit/validate-fixtures';
import { pvCurveAt } from '../components/pv';
import { pvArrayMaxPower, pvArrayVocV, pvUniformArray } from '../components/pv-array';
import { BATTERY_LFP_24V_100AH, PV_GENERIC_100WP } from '../components/test-fixtures';
import { MPPT_40A_24V, MPPT_40A_24V_PROTECTION } from '../components/test-fixtures-mppt';
import type { SccMpptItem } from '../types';
import { NIGHT, NOON, operatingPoint } from './engine-fixtures';
import type { PreparedScc } from './prepare-dc';
import { sccSourceTerm } from './scc-terms';

const HALF = { socPctByBatteryId: { bat1: 50 } };

/** 3 modul 100 Wp seri → SCC MPPT 40 A → LiFePO4 25,6 V. */
const COMPONENTS = [
  place('pv1', 'pv-module'),
  place('pv2', 'pv-module'),
  place('pv3', 'pv-module'),
  place('mppt1', 'scc-mppt'),
  place('bat1', 'battery', BATTERY_LFP_24V_100AH),
];
const WIRES = [
  wire('pv1.neg', 'pv2.pos'),
  wire('pv2.neg', 'pv3.pos'),
  wire('pv1.pos', 'mppt1.pv-pos'),
  wire('pv3.neg', 'mppt1.pv-neg'),
  ...pair('bat1', 'mppt1', 'bat'),
];

const hotCurve = pvCurveAt(PV_GENERIC_100WP, 800, 55);

function preparedMppt(seriesCount: number, limitV = 28.6): PreparedScc {
  const item = {
    id: 'mppt',
    category: 'scc-mppt',
    electrical: MPPT_40A_24V,
    protection: MPPT_40A_24V_PROTECTION,
  } as SccMpptItem;
  const node = {
    id: 'mppt1',
    category: 'scc-mppt' as const,
    pv: { strings: [], irregular: false },
    pvPort: {
      pos: { componentId: 'mppt1', terminalId: 'pv-pos' },
      neg: { componentId: 'mppt1', terminalId: 'pv-neg' },
    },
    batPort: {
      pos: { componentId: 'mppt1', terminalId: 'bat-pos' },
      neg: { componentId: 'mppt1', terminalId: 'bat-neg' },
    },
  };
  const strings = pvUniformArray(hotCurve, seriesCount, 1);
  return { kind: 'mppt', node, item, strings, vocStatus: 'ok', limitV, consumers: [] };
}

describe('sccSourceTerm (MPPT)', () => {
  it('arus tersedia = 0,98 × 0,99 × Pmpp / Vbat; konsumsi sendiri 2 W / 24 V', () => {
    const scc = preparedMppt(3);
    const term = sccSourceTerm(scc, 0, [0]);
    const mppW = pvArrayMaxPower(scc.strings, 35, 85).powerW;
    expect(term.source.availableA(26)).toBeCloseTo((0.98 * 0.99 * mppW) / 26, 2);
    expect(term.selfA).toBeCloseTo(2 / 24);
    expect(term.source.limitV).toBe(28.6);
  });

  it('Voc di bawah Vbat + 5 V atau di bawah jendela: tidak mengisi', () => {
    const twoSeries = preparedMppt(2);
    const vocV = pvArrayVocV(twoSeries.strings);
    const term = sccSourceTerm(twoSeries, 0, [0]);
    expect(term.source.availableA(vocV - 6)).toBeGreaterThan(0);
    expect(term.source.availableA(vocV - 4)).toBe(0);
    expect(sccSourceTerm(preparedMppt(1), 0, [0]).source.availableA(12)).toBe(0);
  });

  it('arus isi dibatasi baterai: titik kerja PV bergeser ke arah Voc, daya = Ichg·Vbat / η', () => {
    const scc = preparedMppt(3);
    const term = sccSourceTerm(scc, 0, [0]);
    const full = term.pvAt(term.source.availableA(26), 26);
    const partial = term.pvAt(2, 26);
    expect(partial.pvVoltageV).toBeGreaterThan(full.pvVoltageV);
    expect(partial.pvVoltageV * partial.pvCurrentA).toBeCloseTo((2 * 26) / 0.98, 3);
    expect(partial.stringCurrentsA[0]).toBeCloseTo(partial.pvCurrentA, 6);
  });

  it('tanpa arus isi: PV di Voc tanpa arus; galat Voc: tidak ada arus tersedia', () => {
    const scc = preparedMppt(3);
    expect(sccSourceTerm(scc, 0, [0]).pvAt(0, 26)).toEqual({
      pvVoltageV: pvArrayVocV(scc.strings),
      pvCurrentA: 0,
      stringCurrentsA: [0],
    });
    const fault = sccSourceTerm({ ...scc, vocStatus: 'fault' }, 0, [0]);
    expect(fault.source.availableA(26)).toBe(0);
  });
});

describe('solveOperatingPoint: PV → SCC MPPT → baterai', () => {
  const point = operatingPoint(COMPONENTS, WIRES, { state: HALF });
  const scc = point.sccs.mppt1;

  it('tidak lagi unsupported: SCC mengisi, PV di dalam jendela MPPT', () => {
    expect(point.status).toBe('ok');
    expect(scc?.status).toBe('charging');
    expect(scc?.pvVoltageV).toBeGreaterThan(35);
    expect(scc?.pvVoltageV).toBeLessThan(85);
    expect(scc?.chargeCurrentA).toBeGreaterThan(5);
    expect(point.batteries.bat1?.currentA).toBeGreaterThan(5);
  });

  it('PV MPPT memanen lebih dari daya pada tegangan baterai; rugi = Pin − Pout', () => {
    const pvW = scc?.pvPowerW ?? 0;
    const chargeW = (scc?.batteryVoltageV ?? 0) * (scc?.chargeCurrentA ?? 0);
    expect(chargeW / pvW).toBeCloseTo(0.98, 2);
    expect(scc?.lossW).toBeGreaterThan(pvW - chargeW);
  });

  it('neraca daya seimbang', () => {
    expect(Math.abs(point.balance.residualW)).toBeLessThan(0.5);
    expect(point.balance.pvW).toBeGreaterThan(150);
  });

  it('malam: idle, baterai melepas daya standby', () => {
    const night = operatingPoint(COMPONENTS, WIRES, { state: HALF, environment: NIGHT });
    expect(night.sccs.mppt1?.status).toBe('idle');
    expect(night.batteries.bat1?.powerW).toBeCloseTo(
      (-2 * (night.batteries.bat1?.voltageV ?? 0)) / 24,
      1,
    );
  });

  it('tahap float: SCC menahan tegangan bus di float 26,8 V (sealed)', () => {
    const state = {
      socPctByBatteryId: { bat1: 80 },
      sccById: { mppt1: { stage: 'float' as const } },
    };
    const held = operatingPoint(COMPONENTS, WIRES, { state, environment: NOON });
    expect(held.sccs.mppt1?.status).toBe('regulating');
    expect(held.dcBuses[0]?.voltageV).toBeCloseTo(26.8, 3);
    expect(Math.abs(held.balance.residualW)).toBeLessThan(0.5);
  });
});
