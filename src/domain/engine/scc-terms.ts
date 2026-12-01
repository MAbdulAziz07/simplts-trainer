// Sumber arus SCC ke bus baterai untuk solve-dc.ts: PWM menarik array ke tegangan baterai
// (MODEL_FISIKA §2.2); MPPT melacak daya maksimum di jendelanya lalu mengubahnya ke tegangan
// baterai (§3.2). Tegangan di sini dirujuk ke tegangan bus; `batOffsetV` = terminal BAT SCC − bus.
import { pvStringCurrentA, pvStringVoltageV } from '../components/pv-array';
import {
  mpptCanStart,
  mpptChargeCurrentA,
  mpptInputForChargeW,
  mpptInputPowerW,
  mpptMaxPowerPoint,
  mpptPointAtPowerW,
  mpptSelfCurrentA,
} from '../components/scc-mppt';
import type { BusSource } from './dc-bus';
import type { PreparedScc } from './prepare-dc';

/** Titik kerja sisi PV untuk arus isi yang terpilih. */
export interface SccPvPoint {
  pvVoltageV: number;
  /** Arus di terminal PV SCC (jumlah arus string). */
  pvCurrentA: number;
  stringCurrentsA: number[];
}

export interface SccSourceTerm {
  /** Konsumsi sendiri dari terminal baterai. */
  selfA: number;
  source: BusSource;
  pvAt: (chargeCurrentA: number, busVoltageV: number) => SccPvPoint;
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

/**
 * Sumber SCC untuk satu putaran. `pvOffsetsV[i]` = jumlah tegangan modul string `i` dikurangi
 * tegangan terminal PV SCC (jatuh tegangan kabel putaran sebelumnya).
 */
export function sccSourceTerm(
  scc: PreparedScc,
  batOffsetV: number,
  pvOffsetsV: readonly number[],
): SccSourceTerm {
  const { strings, vocStatus } = scc;
  const limitV = scc.limitV - batOffsetV;
  const stringAt = (terminalV: number) =>
    strings.map((modules, i) => pvStringCurrentA(modules, terminalV + (pvOffsetsV[i] ?? 0)));
  const vocV = Math.max(
    0,
    ...strings.map((modules, i) => pvStringVoltageV(modules, 0) - (pvOffsetsV[i] ?? 0)),
  );

  if (scc.kind === 'pwm') {
    const { electrical } = scc.item;
    const stringCurrentsA = (busVoltageV: number) => {
      const batteryV = busVoltageV + batOffsetV;
      return vocStatus !== 'ok' || batteryV <= 0
        ? strings.map(() => 0)
        : stringAt(batteryV + electrical.switchDropV);
    };
    return {
      selfA: electrical.selfConsumptionMa / 1000,
      source: {
        availableA: (busVoltageV) =>
          Math.min(sum(stringCurrentsA(busVoltageV)), electrical.chargeCurrentMaxA),
        limitV,
      },
      pvAt: (chargeCurrentA, busVoltageV) => {
        const heldV = Math.min(busVoltageV, limitV);
        const rawA = stringCurrentsA(heldV);
        const totalA = sum(rawA);
        return {
          pvVoltageV: chargeCurrentA > 0 ? heldV + batOffsetV + electrical.switchDropV : vocV,
          pvCurrentA: chargeCurrentA,
          stringCurrentsA: rawA.map((valueA) =>
            totalA > 0 ? (valueA / totalA) * chargeCurrentA : 0,
          ),
        };
      },
    };
  }

  const { electrical } = scc.item;
  const currentAt = (terminalV: number) => sum(stringAt(terminalV));
  const blocked = vocStatus !== 'ok';
  const mpp = blocked ? undefined : mpptMaxPowerPoint(electrical, currentAt, vocV);
  const inputW = mpptInputPowerW(electrical, mpp?.powerW ?? 0);
  return {
    selfA: mpptSelfCurrentA(electrical),
    source: {
      availableA: (busVoltageV) => {
        const batteryV = busVoltageV + batOffsetV;
        if (!mpp || !mpptCanStart(electrical, vocV, batteryV)) return 0;
        return mpptChargeCurrentA(electrical, inputW, batteryV);
      },
      limitV,
    },
    pvAt: (chargeCurrentA, busVoltageV) => {
      if (!mpp || chargeCurrentA <= 0) {
        return { pvVoltageV: vocV, pvCurrentA: 0, stringCurrentsA: strings.map(() => 0) };
      }
      const neededW = mpptInputForChargeW(electrical, chargeCurrentA, busVoltageV + batOffsetV);
      const point = mpptPointAtPowerW(currentAt, neededW, mpp.voltageV, vocV);
      return {
        pvVoltageV: point.voltageV,
        pvCurrentA: point.currentA,
        stringCurrentsA: stringAt(point.voltageV),
      };
    },
  };
}
