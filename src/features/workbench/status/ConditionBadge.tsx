import {
  Ban,
  Check,
  BatteryLow,
  BatteryWarning,
  Flame,
  Gauge,
  ShieldOff,
  TrendingDown,
  TriangleAlert,
  Unplug,
  Wrench,
  ZapOff,
  type LucideIcon,
} from 'lucide-react';
import type { CatalogItem, ComponentCondition } from '@/domain';
import { t } from '@/i18n';
import { REPAIRABLE_CONDITIONS, useSimStore } from '@/store';
import { BADGE_TONE, BMS_CAUSE_TONE, workingOf } from './indicators';

type MarkedCondition = keyof typeof t.status.conditions;

const ICON: Record<MarkedCondition, LucideIcon> = {
  tripped: ZapOff,
  blown: Unplug,
  cutoff: ShieldOff,
  lvd: BatteryLow,
  hvd: BatteryWarning,
  overload: Gauge,
  fault: TriangleAlert,
  collapsed: TrendingDown,
  damaged: Flame,
  unsupported: Ban,
};

const isMarked = (condition: ComponentCondition): condition is MarkedCondition => condition in ICON;
const isRepairable = (condition: MarkedCondition): condition is keyof typeof t.status.repair =>
  condition in t.status.repair && REPAIRABLE_CONDITIONS.includes(condition);

/**
 * Tanda kondisi di pojok kanan atas node: ikon + teks singkat + warna (docs/UX.md §2.4). Komponen
 * yang bekerja normal bercentang, komponen rusak berasap. Kondisi yang bisa dipulihkan mendapat tombol reset; MCB trip dipulihkan lewat
 * tuasnya sendiri.
 */
export function ConditionBadge({ id, item }: { id: string; item: CatalogItem }) {
  const condition = useSimStore((state) => state.snapshot.components[id]?.condition);
  const cause = useSimStore((state) => state.snapshot.components[id]?.cause);
  const repairComponent = useSimStore((state) => state.repairComponent);
  const isWorking = useSimStore((state) => workingOf(id, item, state.snapshot));
  if (isWorking)
    return (
      <span
        className="status-badge"
        data-condition="ok"
        data-tone="ok"
        title={t.status.workingHint}
      >
        <Check aria-hidden size={14} strokeWidth={3} />
        {t.status.working}
        <span className="sr-only">{t.status.workingHint}</span>
      </span>
    );
  if (!condition || !isMarked(condition)) return null;
  const Icon = ICON[condition];
  // BMS: teks, tooltip, dan warna menurut sebab pemutusan.
  const bmsCause = condition === 'cutoff' && cause ? t.status.bmsCauses[cause] : undefined;
  const hint = bmsCause?.hint ?? t.status.conditionHints[condition];
  const tone = (condition === 'cutoff' && cause && BMS_CAUSE_TONE[cause]) || BADGE_TONE[condition];

  return (
    <>
      {condition === 'damaged' && (
        <span aria-hidden className="smoke">
          <i />
          <i />
          <i />
        </span>
      )}
      <span
        className="status-badge"
        data-condition={condition}
        data-tone={tone}
        data-cause={cause}
        title={hint}
      >
        <Icon aria-hidden size={14} />
        {bmsCause?.label ?? t.status.conditions[condition]}
        <span className="sr-only">{hint}</span>
      </span>
      {isRepairable(condition) && (
        <button
          type="button"
          aria-label={t.status.repair[condition](item.name)}
          title={t.status.repair[condition](item.name)}
          onClick={() => repairComponent(id)}
          className="repair-button nodrag nopan"
        >
          <Wrench aria-hidden size={20} />
        </button>
      )}
    </>
  );
}
