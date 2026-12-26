// Uji ujung-ke-ujung paket Rekomendasi: preset `rek` + 31 kabel dari
// docs/panduan/panduan-pengabelan-rekomendasi.md bagian 5, semua MCB ON, simulasi berjalan siang.
import { describe, expect, it } from 'vitest';
import {
  createSimState,
  stepSimulation,
  validateCircuit,
  type CableItem,
  type PlacedComponent,
  type SimState,
  type Wire,
} from '@/domain';
import { loadCatalog } from '../catalog';
import { loadPreset } from '.';

const catalog = loadCatalog();
const preset = loadPreset('rek', catalog);
const components: PlacedComponent[] = preset.components.flatMap(({ id, catalogId }) => {
  const item = catalog.find((candidate) => candidate.id === catalogId);
  return item ? [{ id, item }] : [];
});
const cables = catalog.filter((item): item is CableItem => item.category === 'cable');

const DC = 'cable-pv-h1z2z2k';
const AC = 'cable-nyy-2core';
/** [dari, ke, kabel, penampang mm²]; urutan = tabel panduan bagian 5. */
const TABLE: [string, string, string, number][] = [
  ['bat.pos', 'fuse-bat.in', DC, 16],
  ['fuse-bat.out', 'bms.bat-pos', DC, 16],
  ['bat.neg', 'bms.bat-neg', DC, 16],
  ['bat.bms', 'bms.cell', AC, 2.5],
  ['bms.sys-pos', 'bus-pos.t1', DC, 16],
  ['bms.sys-neg', 'bus-neg.t1', DC, 16],
  ['bus-pos.t2', 'scc.bat-pos', DC, 4],
  ['bus-neg.t2', 'scc.bat-neg', DC, 4],
  ['pv1.neg', 'pv2.pos', DC, 4],
  ['pv1.pos', 'combiner.s1-pos', DC, 4],
  ['pv2.neg', 'combiner.s1-neg', DC, 4],
  ['combiner.out-pos', 'mcb-pv.pos-in', DC, 4],
  ['combiner.out-neg', 'mcb-pv.neg-in', DC, 4],
  ['mcb-pv.pos-out', 'scc.pv-pos', DC, 4],
  ['mcb-pv.neg-out', 'scc.pv-neg', DC, 4],
  ['combiner.s2-pos', 'spd.pos', DC, 4],
  ['combiner.s2-neg', 'spd.neg', DC, 4],
  ['bus-pos.t3', 'load-dc.a', DC, 4],
  ['bus-neg.t3', 'load-dc.b', DC, 4],
  ['bus-pos.t4', 'mcb-inv.pos-in', DC, 16],
  ['bus-neg.t4', 'mcb-inv.neg-in', DC, 16],
  ['mcb-inv.pos-out', 'inv.dc-pos', DC, 16],
  ['mcb-inv.neg-out', 'inv.dc-neg', DC, 16],
  ['inv.ac-l', 'mcb-ac.l-in', AC, 2.5],
  ['inv.ac-n', 'mcb-ac.n-in', AC, 2.5],
  ['mcb-ac.l-out', 'load-ac.a', AC, 2.5],
  ['mcb-ac.n-out', 'load-ac.b', AC, 2.5],
  ['inv.pe', 'bus-pe.t1', AC, 2.5],
  ['spd.pe', 'bus-pe.t2', AC, 2.5],
  ['combiner.pe', 'bus-pe.t3', AC, 2.5],
  ['bus-pe.t4', 'rod.pe', AC, 2.5],
];
const ref = (text: string) => {
  const [componentId = '', terminalId = ''] = text.split('.');
  return { componentId, terminalId };
};
const wires: Wire[] = TABLE.map(([from, to, cableId, areaMm2], i) => ({
  id: `w${i + 1}`,
  from: ref(from),
  to: ref(to),
  cableId,
  areaMm2,
  lengthM: 1,
}));
const ALL_ON = ['fuse-bat', 'mcb-pv', 'mcb-inv', 'mcb-ac'];
const NOON = { irradianceWm2: 800, ambientTempC: 30 };
const NIGHT = { irradianceWm2: 0, ambientTempC: 25 };

function run(seconds: number, environment = NOON, socPct = 50, parts = { components, wires }) {
  let state = createSimState(parts.components, {
    socPctByBatteryId: { bat: socPct },
    closedSwitchIds: ALL_ON,
  });
  const step = () => stepSimulation({ ...parts, cables, environment, state, dtS: 1 });
  let result = step();
  for (let t = 1; t < seconds; t += 1) {
    state = result.state;
    result = step();
  }
  return result;
}

/** Melanjutkan simulasi dari `state` dengan percepatan `speed` (detik simulasi per langkah). */
function runFrom(
  state: SimState,
  steps: number,
  environment: typeof NOON,
  parts = { components, wires },
  speed = 60,
) {
  let result = stepSimulation({ ...parts, cables, environment, state, dtS: 1, speed });
  const events = [...result.snapshot.events];
  for (let i = 1; i < steps; i += 1) {
    result = stepSimulation({ ...parts, cables, environment, state: result.state, dtS: 1, speed });
    events.push(...result.snapshot.events);
  }
  return { ...result, events };
}

describe('paket Rekomendasi: 31 kabel panduan, semua MCB ON', () => {
  it('rangkaian lengkap: 31 kabel, temuan 0', () => {
    expect(wires).toHaveLength(31);
    expect(validateCircuit({ components, wires, cables, closedSwitchIds: ALL_ON })).toEqual([]);
  });

  const { snapshot, state } = run(10);
  const point = snapshot.operatingPoint;

  it('simulasi berjalan: bukan unsupported, tidak ada komponen N/A', () => {
    expect(point.status).toBe('ok');
    const conditions = Object.values(snapshot.components).map((status) => status.condition);
    expect(conditions).not.toContain('unsupported');
    expect(state.trippedSwitchIds).toEqual([]);
    expect(state.damagedComponentIds).toEqual([]);
  });

  it('SCC MPPT mengisi: PV di jendela 35–85 V, arus isi beberapa ampere', () => {
    const scc = point.sccs.scc;
    expect(scc?.status).toBe('charging');
    expect(scc?.pvVoltageV).toBeGreaterThan(35);
    expect(scc?.pvVoltageV).toBeLessThan(85);
    expect(scc?.chargeCurrentA).toBeGreaterThan(5);
    expect(scc?.pvPowerW).toBeGreaterThan(250);
  });

  it('inverter menyala, beban AC mendapat ± 220 V, lampu DC menyala', () => {
    expect(point.inverters.inv?.status).toBe('on');
    expect(point.inverters.inv?.acVoltageV).toBeGreaterThan(200);
    expect(point.loads['load-ac']?.voltageV).toBeGreaterThan(200);
    expect(point.loads['load-ac']?.powerW).toBeGreaterThan(1000);
    expect(point.loads['load-dc']?.powerW).toBeGreaterThan(300);
  });

  it('neraca energi seimbang dan SoC baterai berubah', () => {
    expect(Math.abs(point.balance.residualW)).toBeLessThan(1);
    expect(state.socPctByBatteryId.bat).not.toBe(50);
  });

  it('MCB PV OFF: SCC tidak mengisi, baterai menanggung seluruh beban', () => {
    const closedSwitchIds = ALL_ON.filter((id) => id !== 'mcb-pv');
    const dark = createSimState(components, { socPctByBatteryId: { bat: 50 }, closedSwitchIds });
    const result = stepSimulation({
      components,
      wires,
      cables,
      environment: NOON,
      state: dark,
      dtS: 1,
    });
    const pvOff = result.snapshot.operatingPoint;
    expect(pvOff.sccs.scc?.chargeCurrentA).toBe(0);
    const chargeA = point.sccs.scc?.chargeCurrentA ?? 0;
    const drawWithPvA = -(point.batteries.bat?.currentA ?? 0);
    const drawWithoutPvA = -(pvOff.batteries.bat?.currentA ?? 0);
    expect(drawWithoutPvA - drawWithPvA).toBeGreaterThan(chargeA * 0.9);
  });
});

describe('paket Rekomendasi: baterai hampir habis pada malam hari', () => {
  const loadsOff = (point: ReturnType<typeof run>['snapshot']['operatingPoint']) => {
    expect(point.inverters.inv?.status).not.toBe('on');
    expect(point.loads['load-ac']?.powerW ?? 0).toBeLessThan(1);
    expect(point.loads['load-dc']?.powerW ?? 0).toBeLessThan(1);
  };

  it('BMS eksternal memutus di bawah 22,4 V: beban padam, SoC berhenti turun', () => {
    const { snapshot, state } = run(120, NIGHT, 1);
    expect(state.bmsById.bms).toMatchObject({ open: true, reason: 'under-voltage' });
    expect(snapshot.components.bms?.condition).toBe('cutoff');
    loadsOff(snapshot.operatingPoint);
    const socPct = state.socPctByBatteryId.bat ?? 0;
    expect(socPct).toBeGreaterThan(0);
    expect(run(240, NIGHT, 1).state.socPctByBatteryId.bat).toBeCloseTo(socPct, 2);
  }, 15_000);

  it('pagi hari: BMS yang memutus karena tegangan kurang membiarkan PV mengisi, lalu pulih', () => {
    const night = run(120, NIGHT, 1);
    // Beban dilepas (MCB inverter OFF, kabel lampu DC dicabut) agar seluruh arus PV masuk baterai.
    const unloaded = {
      components,
      wires: wires.filter(({ id }) => !['w17', 'w18'].includes(id)),
    };
    const closedSwitchIds = ALL_ON.filter((id) => id !== 'mcb-inv');
    const charging = runFrom({ ...night.state, closedSwitchIds }, 10, NOON, unloaded);
    expect(charging.state.bmsById.bms).toMatchObject({ open: true, reason: 'under-voltage' });
    expect(charging.snapshot.operatingPoint.dcBuses[0]?.batteryCurrentA).toBeGreaterThan(5);
    expect(charging.snapshot.components.bms).toMatchObject({
      condition: 'cutoff',
      cause: 'under-voltage',
    });

    const morning = runFrom(charging.state, 60, NOON, unloaded);
    expect(morning.events).toContainEqual(
      expect.objectContaining({ kind: 'bms-recover', componentId: 'bms', cause: 'under-voltage' }),
    );
    expect(morning.state.bmsById.bms?.open).toBe(false);
    expect(morning.state.socPctByBatteryId.bat).toBeGreaterThan(5);
    expect(morning.snapshot.components.bms?.condition).toBe('ok');
  }, 30_000);

  it('BMS putus dan inverter gagal menyala berulang: sub-langkah sedikit, jeda kejadian tetap', () => {
    // SoC 7%: PV menaikkan tegangan ke atas Vlvr inverter, tetapi baterai dilarang melepas.
    const state = createSimState(components, {
      socPctByBatteryId: { bat: 7 },
      closedSwitchIds: ALL_ON,
      bmsById: { bms: { open: true, reason: 'under-voltage', overCurrentS: 0 } },
      inverterById: { inv: { on: false, lowVoltageS: 0, offReason: 'lvd' } },
    });
    const unloadedDc = wires.filter(({ id }) => !['w17', 'w18'].includes(id));
    const input = { components, wires: unloadedDc, cables, environment: NOON, state };
    // Satu hitungan aplikasi pada 3600×: 180 s simulasi harus selesai jauh di bawah batas 80.
    const result = stepSimulation({ ...input, dtS: 0.05, speed: 3600, maxSubsteps: 60 });
    expect(result.simulatedS).toBeCloseTo(180, 6);
    const lvdTimesS = (events: { kind: string; timeS: number }[]) =>
      events.filter(({ kind }) => kind === 'inverter-lvd').map(({ timeS }) => timeS);
    const fast = lvdTimesS(result.snapshot.events);
    expect(fast.length).toBeGreaterThan(10);
    // Acuan: langkah 1 s; inverter mati pada saat yang sama.
    const slow = lvdTimesS(runFrom(state, 60, NOON, { components, wires: unloadedDc }, 1).events);
    expect(slow.length).toBeGreaterThan(3);
    slow.forEach((timeS, i) => expect(fast[i]).toBeCloseTo(timeS, 6));
  });

  it('tanpa BMS: LVD mematikan inverter, beban DC menguras sampai 0%, lalu padam', () => {
    const noBms = {
      components: components.filter(({ id }) => id !== 'bms'),
      wires: wires
        .filter(({ id }) => !['w4', 'w5', 'w6'].includes(id))
        .map((wire) =>
          wire.id === 'w2'
            ? { ...wire, to: ref('bus-pos.t1') }
            : wire.id === 'w3'
              ? { ...wire, to: ref('bus-neg.t1') }
              : wire,
        ),
    };
    const findings = validateCircuit({ ...noBms, cables, closedSwitchIds: ALL_ON });
    expect(findings).toMatchObject([{ code: 'bms-missing', severity: 'warning' }]);
    // Tegangan anjlok di ujung pengosongan: LVD inverter (21 V) bekerja lebih dulu.
    const early = run(60, NIGHT, 1, noBms);
    expect(early.state.inverterById.inv).toMatchObject({ on: false, offReason: 'lvd' });
    expect(early.snapshot.operatingPoint.loads['load-dc']?.powerW).toBeGreaterThan(100);
    // Beban DC tanpa LVD menguras baterai sampai kosong; baterai kosong tidak memasok lagi.
    const { snapshot, state } = run(300, NIGHT, 1, noBms);
    expect(state.socPctByBatteryId.bat).toBe(0);
    loadsOff(snapshot.operatingPoint);
  }, 15_000);
});
