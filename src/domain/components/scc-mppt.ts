// Model SCC MPPT (docs/MODEL_FISIKA.md §3): jendela MPPT, batas arus masukan dan daya PV,
// efisiensi konversi, syarat mulai, galat Voc, dan tahap bulk/absorption/float.
import type { SccMpptElectrical, SccMpptProtection } from '../catalog/sources';
import { bisectDecreasing } from './numeric';
import type { SccBatteryType, SccChargeStage, SccVocStatus } from './scc';

/** Tegangan isi ulang basis 12 V (float → bulk); datasheet MPPT tidak mencantumkan. [PERLU VERIFIKASI] */
export const MPPT_RECHARGE_12V_V = 13.0;
const BASE_VOLTAGE_V = 12;
const SECONDS_PER_MINUTE = 60;
const SCAN_POINTS = 200;
const REFINE_ITERATIONS = 40;

/** Arus terminal PV pada tegangan terminal (array beserta jatuh tegangan kabelnya). */
export type PvCurrentFn = (voltageV: number) => number;

export interface MpptSetpoints {
  bulkV: number;
  floatV: number;
  rechargeV: number;
}

export interface MpptPvPoint {
  voltageV: number;
  currentA: number;
  powerW: number;
}

const ZERO_POINT: MpptPvPoint = { voltageV: 0, currentA: 0, powerW: 0 };

/** Pilihan jenis baterai SCC → kunci float MPPT (`flooded` = `vented`). */
function floatKey(batteryType: SccBatteryType): keyof SccMpptElectrical['floatV'] {
  return batteryType === 'flooded' ? 'vented' : batteryType;
}

/** Ambang tahap pengisian; `rechargeV` diskalakan dari basis 12 V ke tegangan nominal. */
export function mpptSetpoints(scc: SccMpptElectrical, batteryType: SccBatteryType): MpptSetpoints {
  return {
    bulkV: scc.bulkV,
    floatV: scc.floatV[floatKey(batteryType)],
    rechargeV: (MPPT_RECHARGE_12V_V * scc.batteryNominalV) / BASE_VOLTAGE_V,
  };
}

/** Voc array terhadap batas: normal, galat tidak mengisi (≤ faktor × batas), atau rusak (§3.3). */
export function mpptVocStatus(arrayVocV: number, protection: SccMpptProtection): SccVocStatus {
  if (arrayVocV <= protection.vocMaxV) return 'ok';
  return arrayVocV <= protection.vocMaxV * protection.vocFaultFactor ? 'fault' : 'damaged';
}

/** Mulai bila baterai ada, Voc ≥ Vbat + ΔVstart, dan Voc ≥ batas bawah jendela (§3.2). */
export function mpptCanStart(
  scc: SccMpptElectrical,
  arrayVocV: number,
  batteryVoltageV: number,
): boolean {
  return (
    batteryVoltageV > 0 &&
    arrayVocV >= batteryVoltageV + scc.startDeltaV &&
    arrayVocV >= scc.mpptMinV
  );
}

/**
 * Titik kerja di atas `fromV` yang menghasilkan daya `powerW` (sisi kanan puncak, daya turun ke
 * arah Voc). Dipakai saat daya dibatasi: titik kerja digeser ke arah Voc, tidak dirusak.
 */
export function mpptPointAtPowerW(
  currentAt: PvCurrentFn,
  powerW: number,
  fromV: number,
  vocV: number,
): MpptPvPoint {
  if (powerW <= 0 || vocV <= 0) return { voltageV: vocV, currentA: 0, powerW: 0 };
  const powerAt = (voltageV: number) => voltageV * currentAt(voltageV);
  if (powerAt(fromV) <= powerW) {
    return { voltageV: fromV, currentA: currentAt(fromV), powerW: powerAt(fromV) };
  }
  const voltageV = bisectDecreasing(powerAt, powerW, fromV, vocV);
  return { voltageV, currentA: currentAt(voltageV), powerW: powerAt(voltageV) };
}

/**
 * Titik daya maksimum di dalam jendela MPPT [mpptMinV, min(mpptMaxV, Voc)] dengan arus masukan
 * ≤ `inputCurrentMaxA`; puncak di luar jendela diabaikan. Bila arus di puncak melebihi batas, titik
 * kerja digeser ke tegangan tempat arus array = batas.
 */
export function mpptMaxPowerPoint(
  scc: SccMpptElectrical,
  currentAt: PvCurrentFn,
  vocV: number,
): MpptPvPoint {
  const lowV = scc.mpptMinV;
  const highV = Math.min(scc.mpptMaxV, vocV);
  if (highV <= lowV) return ZERO_POINT;
  const powerAt = (voltageV: number) => voltageV * currentAt(voltageV);
  const stepV = (highV - lowV) / SCAN_POINTS;
  let bestV = lowV;
  let bestW = powerAt(lowV);
  for (let i = 1; i <= SCAN_POINTS; i += 1) {
    const voltageV = lowV + i * stepV;
    const powerW = powerAt(voltageV);
    if (powerW <= bestW) continue;
    bestV = voltageV;
    bestW = powerW;
  }
  let left = Math.max(bestV - stepV, lowV);
  let right = Math.min(bestV + stepV, highV);
  for (let i = 0; i < REFINE_ITERATIONS; i += 1) {
    const third = (right - left) / 3;
    if (powerAt(left + third) < powerAt(right - third)) left += third;
    else right -= third;
  }
  const refinedV = (left + right) / 2;
  let voltageV = powerAt(refinedV) >= bestW ? refinedV : bestV;
  if (currentAt(voltageV) > scc.inputCurrentMaxA) {
    const limitV = bisectDecreasing(currentAt, scc.inputCurrentMaxA, voltageV, highV);
    voltageV = Math.min(limitV, highV);
  }
  const currentA = Math.min(currentAt(voltageV), scc.inputCurrentMaxA);
  return { voltageV, currentA, powerW: voltageV * currentA };
}

/** Daya yang diambil dari array saat tidak dibatasi baterai: ηtrk · min(Pmpp, Ppv_max). */
export function mpptInputPowerW(scc: SccMpptElectrical, mppPowerW: number): number {
  return scc.trackingEfficiency * Math.min(Math.max(mppPowerW, 0), scc.pvPowerMaxW);
}

/** Arus isi kotor di terminal baterai: min(ηmax·Pin / Vbat, Ichg_max). */
export function mpptChargeCurrentA(
  scc: SccMpptElectrical,
  inputPowerW: number,
  batteryVoltageV: number,
): number {
  if (batteryVoltageV <= 0 || inputPowerW <= 0) return 0;
  return Math.min((scc.efficiencyMax * inputPowerW) / batteryVoltageV, scc.chargeCurrentMaxA);
}

/** Daya masukan yang diperlukan untuk arus isi tertentu: Ichg·Vbat / ηmax. */
export function mpptInputForChargeW(
  scc: SccMpptElectrical,
  chargeCurrentA: number,
  batteryVoltageV: number,
): number {
  return Math.max(chargeCurrentA * batteryVoltageV, 0) / scc.efficiencyMax;
}

/** Arus konsumsi sendiri dari baterai: daya standby / tegangan nominal (Pfix §3.1). */
export function mpptSelfCurrentA(scc: SccMpptElectrical): number {
  return scc.batteryNominalV > 0 ? scc.standbyPowerW / scc.batteryNominalV : 0;
}

/**
 * Tahap berikutnya: bulk → absorption saat Vbat ≥ Vbulk; absorption → float setelah
 * `absorptionDurationMin`; float → bulk saat Vbat < Vrecharge.
 */
export function mpptNextStage(
  scc: SccMpptElectrical,
  setpoints: MpptSetpoints,
  stage: SccChargeStage,
  batteryVoltageV: number,
  absorptionElapsedS: number,
): SccChargeStage {
  if (stage === 'bulk') return batteryVoltageV >= setpoints.bulkV ? 'absorption' : 'bulk';
  if (stage === 'absorption') {
    const durationS = scc.absorptionDurationMin * SECONDS_PER_MINUTE;
    return absorptionElapsedS >= durationS ? 'float' : 'absorption';
  }
  return batteryVoltageV < setpoints.rechargeV ? 'bulk' : 'float';
}
