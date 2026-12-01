// Data uji SCC MPPT: salinan nilai katalog (src/data/catalog). Hanya dipakai berkas *.test.ts.
import type { SccMpptElectrical, SccMpptProtection } from '../catalog/sources';

/** scc-mppt-generic-40a-24v */
export const MPPT_40A_24V: SccMpptElectrical = {
  batteryNominalV: 24,
  mpptMinV: 35,
  mpptMaxV: 85,
  pvVocMaxV: 100,
  pvPowerMaxW: 1040,
  inputCurrentMaxA: 30,
  chargeCurrentMaxA: 40,
  efficiencyMax: 0.98,
  trackingEfficiency: 0.99,
  standbyPowerW: 2,
  startDeltaV: 5,
  bulkV: 28.6,
  floatV: { vented: 26.4, sealed: 26.8, gel: 27.4, nicd: 28.0 },
  lowBatteryAlarmV: 21,
  autoDetectBattery: false,
  batteryTempSensor: false,
  absorptionDurationMin: 120,
  tempOpMinC: -20,
  tempOpMaxC: 55,
};

export const MPPT_40A_24V_PROTECTION: SccMpptProtection = {
  vocMaxV: 100,
  vocFaultFactor: 1.1,
  overloadAlarmPct: 110,
  features: ['reverse-polarity', 'overcharge', 'overload'],
};
