import { ArrowLeft, ChevronLeft, ChevronRight, Link2, Sparkles } from 'lucide-react';
import { computeQuestSynergy } from '../game/engine';
import { QUESTS, formatRwf } from '../game/questsData';
import type { QuestId } from '../game/types';

interface QuestHeaderBarProps {
  questId: QuestId;
  completedQuests: QuestId[];
  onBack: () => void;
  onNavigateQuest: (id: QuestId) => void;
}

export function QuestHeaderBar({
  questId,
  completedQuests,
  onBack,
  onNavigateQuest,
}: QuestHeaderBarProps) {
  const index = QUESTS.findIndex((q) => q.id === questId);
  const current = QUESTS[index] ?? QUESTS[0];
  const prevQuest = QUESTS[(index - 1 + QUESTS.length) % QUESTS.length];
  const nextQuest = QUESTS[(index + 1) % QUESTS.length];
  const related = current.relatedQuestIds
    .map((id) => QUESTS.find((q) => q.id === id))
    .filter((q): q is NonNullable<typeof q> => Boolean(q));
  const synergy = computeQuestSynergy(questId, completedQuests);

  return (
    <div className="bg-white border border-[#E5E2D9] rounded-2xl p-3.5 sm:p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F5F2E9] hover:bg-[#EAE5D7] text-xs font-semibold text-[#1C241E] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Quest Map</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateQuest(prevQuest.id)}
            aria-label={`Previous quest: ${prevQuest.title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2DFD5] hover:bg-[#FAF9F5] text-xs font-semibold text-[#3C4A41] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateQuest(nextQuest.id)}
            aria-label={`Next quest: ${nextQuest.title}`}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E2DFD5] hover:bg-[#FAF9F5] text-xs font-semibold text-[#3C4A41] transition-colors cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-emerald-900">
            Quest {current.order}/{QUESTS.length} · {current.lessonTitle}
          </span>
          <label htmlFor="quick-quest-jump" className="sr-only">
            Jump to any Kigali quest
          </label>
          <select
            id="quick-quest-jump"
            value={questId}
            onChange={(e) => onNavigateQuest(e.target.value as QuestId)}
            className="px-2.5 py-1.5 rounded-lg border border-[#D4D0C4] bg-[#FAF9F5] text-xs font-semibold text-[#14231A] cursor-pointer focus:outline-none focus:ring-2 focus:ring-emerald-600"
          >
            {QUESTS.map((q) => (
              <option key={q.id} value={q.id}>
                {q.order}. {q.title} {completedQuests.includes(q.id) ? '(Done)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Intertwined connections & synergy bar */}
      <div className="pt-2.5 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 font-semibold text-[#526057] mr-1">
            <Link2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>Connected Quests:</span>
          </span>
          {related.map((rq) => {
            const done = completedQuests.includes(rq.id);
            return (
              <button
                key={rq.id}
                type="button"
                onClick={() => onNavigateQuest(rq.id)}
                className={`px-2.5 py-1 rounded-lg border font-medium transition-colors cursor-pointer ${
                  done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-[#DCD7C9] bg-[#FAF9F5] text-[#1C241E] hover:bg-[#EFECE4]'
                }`}
              >
                {rq.order}. {rq.title.split(':')[0]}
                {done ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        {current.synergyFromQuestId && current.synergyBonusRwf && (
          <div
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg font-medium ${
              synergy.active
                ? 'bg-amber-50 border border-amber-200 text-amber-900'
                : 'bg-[#FAF9F5] border border-[#E5E2D9] text-[#526057]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0" aria-hidden="true" />
            {synergy.active ? (
              <span>
                Synergy Active: +{formatRwf(synergy.bonusRwf)} from {synergy.sourceTitle}!
              </span>
            ) : (
              <button
                type="button"
                onClick={() => onNavigateQuest(current.synergyFromQuestId!)}
                className="underline hover:text-[#14231A] cursor-pointer text-left"
              >
                Finish {synergy.sourceTitle} first for +{formatRwf(current.synergyBonusRwf)} synergy
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
