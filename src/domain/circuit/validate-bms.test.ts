import { describe, expect, it } from 'vitest';
import { BATTERY_LFP_24V_100AH } from '../components/test-fixtures';
import type { PlacedComponent } from './types';
import { findingsOf, place, wire } from './validate-fixtures';

/** Baterai LiFePO4 yang wajib BMS eksternal (seperti LFP-Smart 25,6 V). */
function lfpNeedingBms(id: string, required = true): PlacedComponent {
  const battery = place(id, 'battery', BATTERY_LFP_24V_100AH, [
    ['pos', 'dc+'],
    ['neg', 'dc-'],
    ['bms', 'data'],
  ]);
  const protection = { internalBms: false, externalBmsRequired: required };
  return { ...battery, item: { ...battery.item, protection } as PlacedComponent['item'] };
}

const BMS = place('bms1', 'bms', {}, [
  ['bat-pos', 'dc+'],
  ['bat-neg', 'dc-'],
  ['sys-pos', 'dc+'],
  ['sys-neg', 'dc-'],
  ['cell', 'data'],
]);
const FUSE = place('f1', 'fuse', {}, [
  ['in', 'dc+'],
  ['out', 'dc+'],
]);
const COMPONENTS = [lfpNeedingBms('bat1'), FUSE, BMS, place('load1', 'load-dc')];
const SYSTEM_WIRES = [wire('bms1.sys-pos', 'load1.a'), wire('bms1.sys-neg', 'load1.b')];
const CELL_WIRE = wire('bat1.bms', 'bms1.cell', 2.5);
const CORRECT = [
  wire('bat1.pos', 'f1.in'),
  wire('f1.out', 'bms1.bat-pos'),
  wire('bat1.neg', 'bms1.bat-neg'),
  CELL_WIRE,
  ...SYSTEM_WIRES,
];

describe('bmsMissing', () => {
  it('kedua kutub lewat BMS (fuse boleh di antaranya) dan kabel SEL terpasang: tanpa temuan', () => {
    expect(findingsOf('bms-missing', COMPONENTS, CORRECT)).toEqual([]);
  });

  it('baterai langsung ke beban tanpa BMS: peringatan pada kedua kutub dan terminal BMS', () => {
    const wires = [wire('bat1.pos', 'load1.a'), wire('bat1.neg', 'load1.b')];
    expect(findingsOf('bms-missing', COMPONENTS, wires)).toEqual([
      {
        code: 'bms-missing',
        severity: 'warning',
        componentIds: ['bat1'],
        terminals: [
          { componentId: 'bat1', terminalId: 'pos' },
          { componentId: 'bat1', terminalId: 'neg' },
          { componentId: 'bat1', terminalId: 'bms' },
        ],
      },
    ]);
  });

  it('kabel SEL belum dipasang', () => {
    const wires = CORRECT.filter((candidate) => candidate !== CELL_WIRE);
    expect(findingsOf('bms-missing', COMPONENTS, wires)).toMatchObject([
      { componentIds: ['bat1', 'bms1'], terminals: [{ componentId: 'bat1', terminalId: 'bms' }] },
    ]);
  });

  it('BMS dilangkahi: kutub negatif juga langsung ke beban', () => {
    const wires = [...CORRECT, wire('bat1.neg', 'load1.b')];
    expect(findingsOf('bms-missing', COMPONENTS, wires)).toMatchObject([
      { terminals: [{ componentId: 'bat1', terminalId: 'neg' }] },
    ]);
  });

  it('baterai yang tidak wajib BMS eksternal atau belum dikabeli: tanpa temuan', () => {
    const plain = [lfpNeedingBms('bat1', false), place('load1', 'load-dc')];
    const wires = [wire('bat1.pos', 'load1.a'), wire('bat1.neg', 'load1.b')];
    expect(findingsOf('bms-missing', plain, wires)).toEqual([]);
    expect(findingsOf('bms-missing', COMPONENTS, [])).toEqual([]);
  });
});
