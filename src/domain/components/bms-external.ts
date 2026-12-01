// Model BMS eksternal (alat terpisah di antara baterai dan sistem): batas pemutusan dari katalog BMS
// (docs/MODEL_FISIKA.md §4.5). Logika pemutusan sama dengan BMS di dalam baterai (`bmsStep`).
import type { BmsElectrical, BmsProtection } from '../catalog/storage';
import type { BmsLimits } from './bms';

/**
 * Batas BMS eksternal: tegangan per sel × jumlah sel, arus lepas maksimum, tunda, dan faktor hubung
 * singkat. Pemutusan karena suhu belum dimodelkan.
 */
export function externalBmsLimits(
  electrical: Pick<BmsElectrical, 'cellCount' | 'overVoltageCellV' | 'underVoltageCellV'>,
  protection: Pick<
    BmsProtection,
    'overCurrentDischargeA' | 'overCurrentDelayS' | 'shortCircuitFactor'
  >,
): BmsLimits {
  return {
    overVoltageCutoffV: electrical.overVoltageCellV * electrical.cellCount,
    underVoltageCutoffV: electrical.underVoltageCellV * electrical.cellCount,
    overCurrentDischargeA: protection.overCurrentDischargeA,
    overCurrentDelayS: protection.overCurrentDelayS,
    shortCircuitFactor: protection.shortCircuitFactor,
  };
}
