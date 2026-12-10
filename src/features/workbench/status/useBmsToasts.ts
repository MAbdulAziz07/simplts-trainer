// Toast singkat saat BMS memutus atau tersambung lagi, supaya pemulihan sendiri (MODEL_FISIKA.md
// §4.5) tidak lewat diam-diam. Tanda status di node tetap menjadi petunjuk utama.
import { useEffect } from 'react';
import type { SimEvent } from '@/domain';
import { t } from '@/i18n';
import { toPlacedComponents, useCircuitStore, useSimStore, useToastStore } from '@/store';

const isBmsEvent = (event: SimEvent): boolean =>
  (event.kind === 'bms-cutoff' || event.kind === 'bms-recover') && event.componentId !== undefined;

/** Teks toast untuk kejadian BMS; `undefined` untuk kejadian lain. */
export function bmsToastText(event: SimEvent, name: string): string | undefined {
  if (!isBmsEvent(event)) return undefined;
  if (event.kind === 'bms-recover') return t.status.bmsToast.recover(name);
  const cause = event.cause;
  const reason =
    cause && cause in t.status.bmsCauses
      ? t.status.bmsCauses[cause as keyof typeof t.status.bmsCauses].reason
      : t.status.conditionHints.cutoff;
  return t.status.bmsToast.cutoff(name, reason);
}

/** Memasang langganan toast BMS selama meja kerja tampil. */
export function useBmsToasts(): void {
  useEffect(
    () =>
      useSimStore.subscribe((sim, previous) => {
        if (sim.snapshot === previous.snapshot) return;
        const event = sim.snapshot.events.filter(isBmsEvent).at(-1);
        if (!event?.componentId) return;
        const parts = toPlacedComponents(useCircuitStore.getState().doc);
        const name = parts.find((part) => part.id === event.componentId)?.item.name;
        const text = bmsToastText(event, name ?? event.componentId);
        if (text)
          useToastStore.getState().show(text, event.kind === 'bms-cutoff' ? 'warning' : 'info');
      }),
    [],
  );
}
