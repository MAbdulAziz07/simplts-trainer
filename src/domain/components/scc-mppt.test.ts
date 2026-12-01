// Nilai acuan: docs/MODEL_FISIKA.md §3.1–3.4 (toleransi 2%).
import { describe, expect, it } from 'vitest';
import type { SccMpptElectrical, SccMpptProtection } from '../catalog/sources';
import { pvCurveAt } from './pv';
import { pvArrayCurrentA, pvArrayVocV, pvUniformArray } from './pv-array';
import {
  mpptCanStart,
  mpptChargeCurrentA,
  mpptInputForChargeW,
  mpptInputPowerW,
  mpptMaxPowerPoint,
  mpptNextStage,
  mpptPointAtPowerW,
  mpptSelfCurrentA,
  mpptSetpoints,
  mpptVocStatus,
} from './scc-mppt';
import { PV_JS310CB_80P, within } from './test-fixtures';

/** DS-MPPT 600W/24V; ηtrk = 1 agar sama dengan contoh hitung §3.4. */
const MPPT_600W_24V: SccMpptElectrical = {
  batteryNominalV: 24,
  mpptMinV: 30,
  mpptMaxV: 66,
  pvVocMaxV: 75,
  pvPowerMaxW: 600,
  inputCurrentMaxA: 18,
  chargeCurrentMaxA: 25,
  efficiencyMax: 0.98,
  trackingEfficiency: 1,
  standbyPowerW: 2,
  startDeltaV: 5,
  bulkV: 28.6,
  floatV: { vented: 26.4, sealed: 26.8, gel: 27.4, nicd: 28 },
  lowBatteryAlarmV: 21,
  autoDetectBattery: true,
  batteryTempSensor: false,
  absorptionDurationMin: 120,
  tempOpMinC: -20,
  tempOpMaxC: 55,
};
const PROTECTION: SccMpptProtection = {
  vocMaxV: 75,
  vocFaultFactor: 1.1,
  overloadAlarmPct: 110,
  features: ['reverse-polarity'],
};

const expectNear = (actual: number, expected: number, tolerance?: number) =>
  expect(within(actual, expected, tolerance), `${actual} vs acuan ${expected}`).toBe(true);

const hotArray = pvUniformArray(pvCurveAt(PV_JS310CB_80P, 800, 55), 2, 1);
const hotCurrent = (voltageV: number) => pvArrayCurrentA(hotArray, voltageV);
const stcArray = pvUniformArray(pvCurveAt(PV_JS310CB_80P, 1000, 25), 2, 1);
const stcCurrent = (voltageV: number) => pvArrayCurrentA(stcArray, voltageV);

describe('mpptSetpoints', () => {
  it('bulk dan float dari sheet Pengisian; isi ulang 13,0 V × 2 pada 24 V', () => {
    expect(mpptSetpoints(MPPT_600W_24V, 'sealed')).toEqual({
      bulkV: 28.6,
      floatV: 26.8,
      rechargeV: 26,
    });
  });

  it('flooded memakai float vented', () => {
    expect(mpptSetpoints(MPPT_600W_24V, 'flooded').floatV).toBe(26.4);
    expect(mpptSetpoints(MPPT_600W_24V, 'gel').floatV).toBe(27.4);
  });
});

describe('mpptVocStatus', () => {
  it('normal sampai batas, galat sampai 1,1 × batas, lalu rusak', () => {
    expect(mpptVocStatus(75, PROTECTION)).toBe('ok');
    expect(mpptVocStatus(75.4, PROTECTION)).toBe('fault');
    expect(mpptVocStatus(82.5, PROTECTION)).toBe('fault');
    expect(mpptVocStatus(83, PROTECTION)).toBe('damaged');
  });
});

describe('mpptCanStart', () => {
  it('butuh baterai dan Voc ≥ Vbat + 5 V serta ≥ batas bawah jendela', () => {
    expect(mpptCanStart(MPPT_600W_24V, 60, 26)).toBe(true);
    expect(mpptCanStart(MPPT_600W_24V, 30.9, 26)).toBe(false);
    expect(mpptCanStart(MPPT_600W_24V, 29, 20)).toBe(false);
    expect(mpptCanStart(MPPT_600W_24V, 60, 0)).toBe(false);
  });
});

describe('mpptMaxPowerPoint', () => {
  it('§3.4 normal: 2S JS310CB-80P, G 800, Tc 55 → 438,9 W pada 44,7 V', () => {
    const point = mpptMaxPowerPoint(MPPT_600W_24V, hotCurrent, pvArrayVocV(hotArray));
    expectNear(point.powerW, 438.9);
    expectNear(point.voltageV, 44.7);
    expectNear(point.currentA, 9.81);
  });

  it('puncak di luar jendela diabaikan: jendela 50–66 V memilih titik pada 50 V', () => {
    const narrow = { ...MPPT_600W_24V, mpptMinV: 50 };
    const point = mpptMaxPowerPoint(narrow, hotCurrent, pvArrayVocV(hotArray));
    expectNear(point.voltageV, 50, 0.01);
    expect(point.powerW).toBeLessThan(438.9);
  });

  it('arus di puncak melebihi Iin_max: titik kerja digeser ke arus = batas', () => {
    const limited = { ...MPPT_600W_24V, inputCurrentMaxA: 6 };
    const point = mpptMaxPowerPoint(limited, hotCurrent, pvArrayVocV(hotArray));
    expectNear(point.currentA, 6, 0.001);
    expect(point.voltageV).toBeGreaterThan(44.7);
  });

  it('Voc di bawah jendela: tidak ada titik kerja', () => {
    const point = mpptMaxPowerPoint(MPPT_600W_24V, hotCurrent, 25);
    expect(point.powerW).toBe(0);
  });
});

describe('mpptInputPowerW dan mpptChargeCurrentA', () => {
  it('§3.4: Pout = 0,98 × 438,9 − 2 = 428,1 W; Iout 16,5 A pada 26,0 V', () => {
    const inputW = mpptInputPowerW(MPPT_600W_24V, 438.9);
    const chargeA = mpptChargeCurrentA(MPPT_600W_24V, inputW, 26);
    const netA = chargeA - mpptSelfCurrentA(MPPT_600W_24V);
    expectNear(netA * 26, 428.1);
    expectNear(netA, 16.5);
  });

  it('STC 622 W dibatasi Ppv_max 600 W; ηtrk mengurangi daya masukan', () => {
    const point = mpptMaxPowerPoint(MPPT_600W_24V, stcCurrent, pvArrayVocV(stcArray));
    expectNear(point.powerW, 622, 0.03);
    expect(mpptInputPowerW(MPPT_600W_24V, point.powerW)).toBe(600);
    expect(mpptInputPowerW({ ...MPPT_600W_24V, trackingEfficiency: 0.99 }, 400)).toBeCloseTo(396);
  });

  it('arus isi dibatasi Ichg_max; tanpa baterai nol', () => {
    expect(mpptChargeCurrentA(MPPT_600W_24V, 1000, 24)).toBe(25);
    expect(mpptChargeCurrentA(MPPT_600W_24V, 400, 0)).toBe(0);
  });

  it('daya masukan untuk arus isi tertentu adalah kebalikannya', () => {
    const inputW = mpptInputForChargeW(MPPT_600W_24V, 10, 26);
    expect(mpptChargeCurrentA(MPPT_600W_24V, inputW, 26)).toBeCloseTo(10);
  });
});

describe('mpptPointAtPowerW', () => {
  it('daya dibatasi: titik kerja bergeser dari Vmp ke arah Voc', () => {
    const mpp = mpptMaxPowerPoint(MPPT_600W_24V, hotCurrent, pvArrayVocV(hotArray));
    const point = mpptPointAtPowerW(hotCurrent, 200, mpp.voltageV, pvArrayVocV(hotArray));
    expectNear(point.powerW, 200, 0.001);
    expect(point.voltageV).toBeGreaterThan(mpp.voltageV);
    expect(point.voltageV).toBeLessThan(pvArrayVocV(hotArray));
  });

  it('daya nol: array di Voc tanpa arus; daya di atas puncak: tetap di titik awal', () => {
    const vocV = pvArrayVocV(hotArray);
    expect(mpptPointAtPowerW(hotCurrent, 0, 44.7, vocV)).toEqual({
      voltageV: vocV,
      currentA: 0,
      powerW: 0,
    });
    expect(mpptPointAtPowerW(hotCurrent, 1000, 44.7, vocV).voltageV).toBe(44.7);
  });
});

describe('mpptNextStage', () => {
  const setpoints = mpptSetpoints(MPPT_600W_24V, 'sealed');
  it('bulk → absorption pada Vbulk; absorption → float setelah 120 menit', () => {
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'bulk', 28.5, 0)).toBe('bulk');
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'bulk', 28.6, 0)).toBe('absorption');
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'absorption', 28.6, 7199)).toBe('absorption');
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'absorption', 28.6, 7200)).toBe('float');
  });

  it('float → bulk saat Vbat < 26,0 V', () => {
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'float', 26.1, 0)).toBe('float');
    expect(mpptNextStage(MPPT_600W_24V, setpoints, 'float', 25.9, 0)).toBe('bulk');
  });
});

describe('mpptSelfCurrentA', () => {
  it('2 W pada 24 V', () => {
    expect(mpptSelfCurrentA(MPPT_600W_24V)).toBeCloseTo(2 / 24);
  });
});
