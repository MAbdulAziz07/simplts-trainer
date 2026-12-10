// Model satu bus baterai untuk satu langkah: bank baterai, kurva array PV, dan setelan SCC PWM
// atau MPPT dari katalog dan keadaan (MODEL_FISIKA §1.5, §2.2, §3.2). Dipakai solve-dc.ts.
import type { DcBus, DcConsumer, SccNode, SystemTopology } from '../circuit/subsystem-types';
import type { PlacedComponent } from '../circuit/types';
import { pvCellTempC, pvCurveAt, type PvCurve } from '../components/pv';
import { pvArrayVocV, pvShadedIrradianceWm2 } from '../components/pv-array';
import { pwmDetectVoltageScale, pwmSetpoints, pwmVocStatus } from '../components/scc';
import type { SccVocStatus } from '../components/scc';
import { mpptSetpoints, mpptVocStatus } from '../components/scc-mppt';
import type {
  CatalogItemOf,
  ComponentCategory,
  PvModuleItem,
  SccMpptItem,
  SccPwmItem,
} from '../types';
import { bankRestVoltageV } from './dc-bus';
import type { BatteryBank } from './dc-bus';
import type { SolverEnvironment, SolverState } from './types';

const DEFAULT_SOC_PCT = 100;

export type ItemLookup = <C extends ComponentCategory>(
  id: string,
  category: C,
) => CatalogItemOf<C> | undefined;

interface PreparedSccBase {
  node: SccNode;
  /** Kurva modul tiap string pada iradiasi dan suhu saat ini. */
  strings: PvCurve[][];
  vocStatus: SccVocStatus;
  /** Tegangan yang ditahan di terminal baterai SCC (absorption atau float). */
  limitV: number;
  /** Pemakai di terminal beban; kosong bila terminal beban sedang diputus. */
  consumers: DcConsumer[];
}

/** SCC siap hitung: PWM menarik PV ke tegangan baterai; MPPT melacak daya maksimum. */
export type PreparedScc = PreparedSccBase &
  ({ kind: 'pwm'; item: SccPwmItem } | { kind: 'mppt'; item: SccMpptItem });

export interface PreparedBus {
  bus: DcBus;
  /** `undefined` = bus tidak bisa dihitung (bank tidak seragam, susunan PV campuran). */
  bank?: BatteryBank;
  sccs: PreparedScc[];
  consumers: DcConsumer[];
}

export function itemLookup(components: readonly PlacedComponent[]): ItemLookup {
  const byId = new Map(components.map((component) => [component.id, component.item]));
  return <C extends ComponentCategory>(id: string, category: C) => {
    const item = byId.get(id);
    return item?.category === category ? (item as CatalogItemOf<C>) : undefined;
  };
}

/** Kurva I-V satu modul pada iradiasi (dikurangi bayangan) dan suhu sel saat ini. */
export function pvModuleCurve(
  id: string,
  module: PvModuleItem,
  environment: SolverEnvironment,
  state: SolverState,
): PvCurve {
  const shadedFraction = state.shadedFractionByPvId?.[id] ?? 0;
  const irradianceWm2 = pvShadedIrradianceWm2(environment.irradianceWm2, shadedFraction);
  const cellTempC = pvCellTempC(environment.ambientTempC, irradianceWm2, module.electrical.noctC);
  return pvCurveAt(module.electrical, irradianceWm2, cellTempC);
}

/** BMS eksternal yang terminal BAT+ atau SIS+-nya berada di net positif bus. */
export function busBmsIds(bus: DcBus, topology: SystemTopology): string[] {
  return topology.components
    .filter(({ id, item }) => {
      if (item.category !== 'bms') return false;
      const nets = topology.netlist.netIdByTerminal[id] ?? {};
      return [nets['bat-pos'], nets['sys-pos']].includes(bus.posNetId);
    })
    .map(({ id }) => id);
}

/** Arah yang diblokir BMS untuk bank: dari BMS di dalam baterainya atau BMS eksternal di bus. */
function bankBlock(
  ids: readonly string[],
  bmsIds: readonly string[],
  state: SolverState,
): BatteryBank['blocked'] {
  const blocks = [...ids, ...bmsIds].map((id) => state.bmsBlockById?.[id]);
  return blocks.includes('discharge')
    ? 'discharge'
    : blocks.includes('charge')
      ? 'charge'
      : undefined;
}

function prepareBank(
  bus: DcBus,
  topology: SystemTopology,
  itemOf: ItemLookup,
  state: SolverState,
): BatteryBank | undefined {
  const { strings, irregular } = bus.battery;
  const ids = strings.flat();
  const items = ids.map((id) => itemOf(id, 'battery'));
  const [first] = items;
  const seriesCount = strings[0]?.length ?? 0;
  const uniform =
    items.every((item) => item !== undefined && item.id === first?.id) &&
    strings.every((string) => string.length === seriesCount);
  if (irregular || !first || !uniform) return undefined;
  const socSumPct = ids.reduce(
    (sumPct, id) => sumPct + (state.socPctByBatteryId?.[id] ?? DEFAULT_SOC_PCT),
    0,
  );
  const blocked = bankBlock(ids, busBmsIds(bus, topology), state);
  return {
    electrical: first.electrical,
    seriesCount,
    parallelCount: strings.length,
    socPct: socSumPct / ids.length,
    ...(blocked && { blocked }),
  };
}

/** Model satu bus untuk satu langkah; bus yang memuat bagian belum didukung tidak punya `bank`. */
export function prepareDcBus(
  bus: DcBus,
  topology: SystemTopology,
  itemOf: ItemLookup,
  environment: SolverEnvironment,
  state: SolverState,
): PreparedBus {
  const bank = prepareBank(bus, topology, itemOf, state);
  const nodes = topology.sccs.filter((node) => node.busId === bus.id);
  const consumers = topology.dcConsumers.filter((consumer) => consumer.busId === bus.id);
  const sccs: PreparedScc[] = [];
  for (const node of nodes) {
    const pwm = itemOf(node.id, 'scc-pwm');
    const mppt = itemOf(node.id, 'scc-mppt');
    const modules = node.pv.strings.map((ids) =>
      ids.map((id) => ({ id, item: itemOf(id, 'pv-module') })),
    );
    if (
      !bank ||
      (!pwm && !mppt) ||
      node.pv.irregular ||
      modules.flat().some((module) => !module.item)
    ) {
      return { bus, sccs: [], consumers };
    }
    const strings = modules.map((string) =>
      string.flatMap(({ id, item: module }) =>
        module ? [pvModuleCurve(id, module, environment, state)] : [],
      ),
    );
    const sccState = state.sccById?.[node.id] ?? {};
    const batteryType = sccState.batteryType ?? 'sealed';
    const isFloat = sccState.stage === 'float';
    if (mppt) {
      const setpoints = mpptSetpoints(mppt.electrical, batteryType);
      sccs.push({
        kind: 'mppt',
        node,
        item: mppt,
        strings,
        vocStatus: mpptVocStatus(pvArrayVocV(strings), mppt.protection),
        limitV: isFloat ? setpoints.floatV : setpoints.bulkV,
        consumers: [],
      });
      continue;
    }
    if (!pwm) continue;
    const scale =
      sccState.voltageScale ?? pwmDetectVoltageScale(pwm.electrical, bankRestVoltageV(bank));
    const setpoints = pwmSetpoints(pwm.electrical, batteryType, scale);
    sccs.push({
      kind: 'pwm',
      node,
      item: pwm,
      strings,
      vocStatus: pwmVocStatus(pvArrayVocV(strings), setpoints.pvVocMaxV, pwm.protection),
      limitV: isFloat ? setpoints.floatV : setpoints.absorptionV,
      consumers:
        sccState.loadConnected === false
          ? []
          : topology.dcConsumers.filter((consumer) => consumer.sccId === node.id),
    });
  }
  return bank ? { bus, bank, sccs, consumers } : { bus, sccs, consumers };
}
