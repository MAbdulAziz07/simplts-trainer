import { describe, expect, it } from 'vitest';
import { BMS_CLOSED, bmsStep } from './bms';
import { externalBmsLimits } from './bms-external';

/** bms-ext-24v */
const LIMITS = externalBmsLimits(
  { cellCount: 8, overVoltageCellV: 3.65, underVoltageCellV: 2.8 },
  { overCurrentDischargeA: 200, overCurrentDelayS: 10, shortCircuitFactor: 3 },
);

describe('externalBmsLimits', () => {
  it('ambang tegangan = tegangan sel × jumlah sel', () => {
    expect(LIMITS.underVoltageCutoffV).toBeCloseTo(22.4, 6);
    expect(LIMITS.overVoltageCutoffV).toBeCloseTo(29.2, 6);
  });

  it('arus lepas, tunda, dan faktor hubung singkat dari katalog', () => {
    expect(LIMITS).toMatchObject({
      overCurrentDischargeA: 200,
      overCurrentDelayS: 10,
      shortCircuitFactor: 3,
    });
  });

  it('memutus saat baterai 24 V melepas di bawah 22,4 V, tidak saat 22,5 V', () => {
    expect(bmsStep(LIMITS, BMS_CLOSED, 22.5, -90, 1).open).toBe(false);
    expect(bmsStep(LIMITS, BMS_CLOSED, 22.3, -90, 1)).toMatchObject({
      open: true,
      reason: 'under-voltage',
    });
  });
});
