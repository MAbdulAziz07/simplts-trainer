// Aturan BMS eksternal: baterai yang wajib BMS eksternal (katalog `externalBmsRequired`) harus
// dilewatkan BMS pada kedua kutubnya dan tersambung ke terminal SEL BMS (MODEL_FISIKA.md §4.5).
import type { ComponentCategory } from '../types';
import { deriveBridges } from './bridges';
import { buildNetlist } from './graph';
import type { Finding, Netlist, TerminalRef } from './types';
import { finding, netOf, ofCategory, terminalKey, terminalsInNet } from './validate-context';
import type { ValidationContext } from './validate-context';

/** Yang boleh berada di antara kutub baterai dan terminal BAT BMS. */
const BATTERY_SIDE: readonly ComponentCategory[] = ['battery', 'fuse', 'mcb-dc', 'busbar', 'bms'];
/** Kutub baterai → terminal BMS yang harus dicapainya. */
const POLES = [
  ['pos', 'bat-pos'],
  ['neg', 'bat-neg'],
] as const;

/** Netlist tanpa jalur di dalam BMS: sisi baterai dan sisi sistem terpisah. */
function withoutBmsPaths(ctx: ValidationContext): Netlist {
  const bridges = deriveBridges(ctx.components).filter(
    (bridge) => ctx.byId.get(bridge.from.componentId)?.item.category !== 'bms',
  );
  return buildNetlist(ctx.components, ctx.input.wires, bridges);
}

/**
 * Baterai wajib BMS eksternal yang dipakai tanpa BMS: kutubnya tidak sampai ke BAT+/BAT− BMS,
 * kutubnya juga tersambung langsung ke alat lain (BMS dilangkahi), atau kabel SEL belum dipasang.
 */
export function bmsMissing(ctx: ValidationContext): Finding[] {
  const required = ofCategory(ctx, 'battery').filter(
    ({ id, item }) =>
      item.protection.externalBmsRequired === true &&
      item.terminals.some((terminal) =>
        ctx.wired.has(terminalKey({ componentId: id, terminalId: terminal.id })),
      ),
  );
  if (required.length === 0) return [];
  const split = withoutBmsPaths(ctx);
  const findings: Finding[] = [];
  for (const { id } of required) {
    const missing: TerminalRef[] = [];
    const bmsIds = new Set<string>();
    for (const [pole, bmsTerminal] of POLES) {
      const netId = netOf(split, id, pole);
      const reached = terminalsInNet(ctx, split, netId, ['bms']).filter(
        (ref) => ref.terminalId === bmsTerminal,
      );
      const bypassed = (split.nets.find((net) => net.id === netId)?.terminals ?? []).some(
        (ref) => !BATTERY_SIDE.includes(ctx.byId.get(ref.componentId)?.item.category ?? 'battery'),
      );
      for (const ref of reached) bmsIds.add(ref.componentId);
      if (reached.length === 0 || bypassed) missing.push({ componentId: id, terminalId: pole });
    }
    const cell = terminalsInNet(ctx, ctx.design, netOf(ctx.design, id, 'bms'), ['bms']).filter(
      (ref) => ref.terminalId === 'cell',
    );
    if (cell.length === 0) missing.push({ componentId: id, terminalId: 'bms' });
    if (missing.length > 0) {
      findings.push(finding('bms-missing', 'warning', [id, ...bmsIds], { terminals: missing }));
    }
  }
  return findings;
}
