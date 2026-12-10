import { describe, expect, it } from 'vitest';
import { bmsToastText } from './useBmsToasts';

describe('bmsToastText', () => {
  it('BMS memutus: nama alat dan sebabnya', () => {
    const event = {
      kind: 'bms-cutoff',
      timeS: 0,
      componentId: 'bms',
      cause: 'under-voltage',
    } as const;
    expect(bmsToastText(event, 'BMS Eksternal 24V')).toBe(
      'BMS Eksternal 24V: BMS memutus (tegangan rendah)',
    );
  });

  it('BMS pulih sendiri', () => {
    const event = {
      kind: 'bms-recover',
      timeS: 0,
      componentId: 'bms',
      cause: 'under-voltage',
    } as const;
    expect(bmsToastText(event, 'BMS Eksternal 24V')).toBe('BMS Eksternal 24V: BMS tersambung lagi');
  });

  it('kejadian lain tidak memberi toast', () => {
    expect(
      bmsToastText({ kind: 'mcb-trip', timeS: 0, componentId: 'mcb1' }, 'MCB'),
    ).toBeUndefined();
  });
});
