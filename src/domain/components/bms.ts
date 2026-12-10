// Model BMS baterai LiFePO4 (di dalam baterai atau alat eksternal): pemutusan karena tegangan, arus
// lebih, dan hubung singkat, serta pemulihan sendiri setelah tegangan kembali wajar
// (docs/MODEL_FISIKA.md §4.5). Arus > 0 = mengisi, arus < 0 = melepas. Batas suhu belum dimodelkan.
import type { BatteryProtection } from '../catalog/storage';

/** Tunda arus lebih bila katalog tidak memuatnya (§4.5). [PERLU VERIFIKASI] */
export const BMS_DEFAULT_OVER_CURRENT_DELAY_S = 10;
/** Ambang hubung singkat sebagai kelipatan `Idis_max` bila katalog tidak memuatnya. [PERLU VERIFIKASI] */
export const BMS_DEFAULT_SHORT_CIRCUIT_FACTOR = 3;
/**
 * Tegangan pulih setelah tegangan kurang, sebagai kelipatan ambang putus (24 V: 22,4 → 25,5 V,
 * ≈ 3,2 V/sel). [PERLU VERIFIKASI]
 */
export const BMS_UNDER_VOLTAGE_RELEASE_FACTOR = 1.14;
/**
 * Tegangan pulih setelah tegangan lebih, sebagai kelipatan ambang putus (24 V: 29,2 → 27,2 V,
 * ≈ 3,4 V/sel). [PERLU VERIFIKASI]
 */
export const BMS_OVER_VOLTAGE_RELEASE_FACTOR = 0.93;

export type BmsCutoffReason = 'over-voltage' | 'under-voltage' | 'over-current' | 'short-circuit';

/**
 * Arah yang diblokir BMS yang memutus: tegangan kurang hanya melarang melepas (baterai masih boleh
 * diisi), tegangan lebih hanya melarang mengisi; arus lebih dan hubung singkat memutus semua.
 */
export type BmsBlock = 'discharge' | 'charge' | 'all';

export interface BmsLimits {
  overVoltageCutoffV?: number;
  underVoltageCutoffV?: number;
  overCurrentDischargeA?: number;
  overCurrentDelayS: number;
  shortCircuitFactor: number;
}

/** `open = true` berarti BMS memutus baterai (sebagian atau seluruhnya, lihat `bmsBlock`). */
export interface BmsState {
  open: boolean;
  reason?: BmsCutoffReason;
  /** Lama arus lepas terus-menerus di atas `Idis_max`. */
  overCurrentS: number;
}

export const BMS_CLOSED: BmsState = { open: false, overCurrentS: 0 };

/** Batas BMS dari katalog; `undefined` bila baterai tidak punya BMS di dalam. */
export function bmsLimits(protection: BatteryProtection): BmsLimits | undefined {
  if (!protection.internalBms) return undefined;
  const { overVoltageCutoffV, underVoltageCutoffV, overCurrentDischargeA } = protection;
  return {
    ...(overVoltageCutoffV !== undefined && { overVoltageCutoffV }),
    ...(underVoltageCutoffV !== undefined && { underVoltageCutoffV }),
    ...(overCurrentDischargeA !== undefined && { overCurrentDischargeA }),
    overCurrentDelayS: protection.overCurrentDelayS ?? BMS_DEFAULT_OVER_CURRENT_DELAY_S,
    shortCircuitFactor: protection.shortCircuitFactor ?? BMS_DEFAULT_SHORT_CIRCUIT_FACTOR,
  };
}

/** Arah yang diblokir; `undefined` bila BMS tersambung. */
export function bmsBlock(state: BmsState | undefined): BmsBlock | undefined {
  if (!state?.open) return undefined;
  if (state.reason === 'under-voltage') return 'discharge';
  if (state.reason === 'over-voltage') return 'charge';
  return 'all';
}

/**
 * BMS yang memutus karena tegangan pulih sendiri: setelah tegangan kurang, saat baterai diisi dan
 * tegangannya mencapai tegangan pulih; setelah tegangan lebih, saat baterai tidak diisi dan
 * tegangannya turun ke tegangan pulih. Arus lebih dan hubung singkat terkunci sampai direset.
 */
function released(limits: BmsLimits, state: BmsState, voltageV: number, currentA: number): boolean {
  const { underVoltageCutoffV, overVoltageCutoffV } = limits;
  if (state.reason === 'under-voltage' && underVoltageCutoffV !== undefined) {
    return currentA > 0 && voltageV >= underVoltageCutoffV * BMS_UNDER_VOLTAGE_RELEASE_FACTOR;
  }
  if (state.reason === 'over-voltage' && overVoltageCutoffV !== undefined) {
    return currentA <= 0 && voltageV <= overVoltageCutoffV * BMS_OVER_VOLTAGE_RELEASE_FACTOR;
  }
  return false;
}

/**
 * Keadaan BMS setelah `dtS` pada tegangan terminal dan arus baterai. Hubung singkat dan batas
 * tegangan memutus seketika; arus lebih memutus setelah tunda. Tegangan lebih hanya memutus saat
 * mengisi, tegangan kurang hanya saat tidak mengisi.
 */
export function bmsStep(
  limits: BmsLimits,
  state: BmsState,
  voltageV: number,
  currentA: number,
  dtS: number,
): BmsState {
  if (state.open) return released(limits, state, voltageV, currentA) ? BMS_CLOSED : state;
  const open = (reason: BmsCutoffReason): BmsState => ({ open: true, reason, overCurrentS: 0 });
  const dischargeA = Math.max(-currentA, 0);
  const maxA = limits.overCurrentDischargeA;
  if (maxA !== undefined && dischargeA > limits.shortCircuitFactor * maxA) {
    return open('short-circuit');
  }
  if (limits.overVoltageCutoffV !== undefined && currentA > 0) {
    if (voltageV > limits.overVoltageCutoffV) return open('over-voltage');
  }
  if (limits.underVoltageCutoffV !== undefined && currentA <= 0) {
    if (voltageV < limits.underVoltageCutoffV) return open('under-voltage');
  }
  if (maxA === undefined || dischargeA <= maxA) return { open: false, overCurrentS: 0 };
  const overCurrentS = state.overCurrentS + dtS;
  return overCurrentS >= limits.overCurrentDelayS
    ? open('over-current')
    : { open: false, overCurrentS };
}
