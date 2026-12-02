import { useState } from 'react';
import { Award, CalendarPlus, CheckCircle2, Link2, Play, Sparkles } from 'lucide-react';
import { calculateWeeklySaveInterest, computeQuestSynergy, getWeekTheme } from '../game/engine';
import { ASSET_PATHS, QUESTS, formatRwf, formatRwfSigned } from '../game/questsData';
import type { QuestCategory, QuestId } from '../game/types';
import { IllustratedAsset } from './IllustratedAsset';

interface QuestMapViewProps {
  weekNumber: number;
  totalQuestsCompletedAllTime: number;
  saveJarBalance: number;
  completedQuests: QuestId[];
  masteredQuests: QuestId[];
  questBestProfits: Partial<Record<QuestId, number>>;
  onSelectQuest: (id: QuestId) => void;
  onAdvanceWeek: () => void;
}

const FILTERS: { id: 'all' | QuestCategory; label: string }[] = [
  { id: 'all', label: 'All Quests (10)' },
  { id: 'earn', label: 'Earn' },
  { id: 'budget', label: 'Budget' },
  { id: 'save', label: 'Save & Share' },
];

export function QuestMapView({
  weekNumber,
  totalQuestsCompletedAllTime,
  saveJarBalance,
  completedQuests,
  masteredQuests,
  questBestProfits,
  onSelectQuest,
  onAdvanceWeek,
}: QuestMapViewProps) {
  const [filter, setFilter] = useState<'all' | QuestCategory>('all');

  const visibleQuests =
    filter === 'all' ? QUESTS : QUESTS.filter((q) => q.category === filter);

  const nextQuest = QUESTS.find((q) => !completedQuests.includes(q.id)) ?? QUESTS[0];
  const weekDone = completedQuests.length >= QUESTS.length;
  const weekTheme = getWeekTheme(weekNumber);
  const projectedInterest = calculateWeeklySaveInterest(saveJarBalance);

  const categoryLabel = (cat: QuestCategory) => {
    if (cat === 'earn') return 'Earn RWF';
    if (cat === 'budget') return 'Budget Smart';
    return 'Save & Grow';
  };

  return (
    <div className="space-y-8">
      {/* Guide Aline Kigali Coach Banner */}
      <section className="bg-white border border-[#E5E2D9] rounded-2xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-5">
          <div className="w-16 h-16 sm:w-22 sm:h-22 rounded-2xl overflow-hidden border border-[#E5E2D9] bg-[#FAF9F5] shrink-0">
            <IllustratedAsset
              src={ASSET_PATHS.guideAline}
              alt="Guide Aline smiling in a green explorer vest overlooking Kigali hills"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-800 mb-1 tabular-nums">
              Guide Aline · Week {weekNumber}: {weekTheme} · {totalQuestsCompletedAllTime} Completed
              All-Time
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#14231A] [text-wrap:balance]">
              {weekDone
                ? `Week ${weekNumber} Complete! Ready for Week ${weekNumber + 1}?`
                : `Next Up: ${nextQuest.title}`}
            </h1>
            <p className="text-sm text-[#4A5B51] mt-1 max-w-xl">
              {weekDone
                ? `Congratulations! Start Week ${weekNumber + 1} to collect ${formatRwfSigned(projectedInterest)} (+5%) compound interest in your Save Jar and play all 10 intertwined quests again.`
                : nextQuest.summary}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {weekDone ? (
            <button
              type="button"
              onClick={onAdvanceWeek}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CalendarPlus className="w-4 h-4" aria-hidden="true" />
              <span>Start Week {weekNumber + 1} ({formatRwfSigned(projectedInterest)})</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onSelectQuest(nextQuest.id)}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>Jump Into Quest</span>
            </button>
          )}
        </div>
      </section>

      {/* Connected 10-Stop Kigali Route Strip for instant navigation */}
      <section className="bg-white border border-[#E5E2D9] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Link2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
            <h2 className="font-display text-base font-bold text-[#14231A]">
              Connected 10-Quest Kigali Route
            </h2>
          </div>
          <span className="text-xs text-[#526057] tabular-nums">
            {masteredQuests.length}/{QUESTS.length} Lessons Mastered
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUESTS.map((q) => {
            const done = completedQuests.includes(q.id);
            const mastered = masteredQuests.includes(q.id);
            const isNext = q.id === nextQuest.id && !weekDone;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => onSelectQuest(q.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  isNext
                    ? 'border-amber-500 bg-amber-50 text-amber-950'
                    : done
                    ? 'border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100'
                    : 'border-[#E2DFD5] bg-[#FAF9F5] text-[#1C241E] hover:bg-[#EFECE4]'
                }`}
              >
                <span className="font-mono">{String(q.order).padStart(2, '0')}</span>
                <span>{q.title.split(':')[0]}</span>
                {mastered ? (
                  <Award className="w-3.5 h-3.5 text-amber-600" aria-label="Lesson mastered" />
                ) : done ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-label="Completed" />
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      {/* Filter & Quest Cards */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#14231A]">
              Kigali Quests · Week {weekNumber}
            </h2>
            <p className="text-sm text-[#526057]">
              Quests link together across Kigali—finishing connected quests unlocks Synergy Bonuses
              and Smart-Choice Mastery Rewards!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {completedQuests.length > 0 && !weekDone && (
              <button
                type="button"
                onClick={onAdvanceWeek}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700/30 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 transition-colors whitespace-nowrap cursor-pointer"
              >
                <CalendarPlus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Next Week ({formatRwfSigned(projectedInterest)} Save)</span>
              </button>
            )}

            <div
              role="group"
              aria-label="Filter quests by topic"
              className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl"
            >
              {FILTERS.map((f) => {
                const active = filter === f.id;
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilter(f.id)}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-white text-[#14231A] shadow-xs'
                        : 'text-[#526057] hover:text-[#14231A]'
                    }`}
                  >
                    {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleQuests.map((quest) => {
            const isDone = completedQuests.includes(quest.id);
            const isMastered = masteredQuests.includes(quest.id);
            const best = questBestProfits[quest.id];
            const synergy = computeQuestSynergy(quest.id, completedQuests);

            return (
              <article
                key={quest.id}
                className="bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden flex flex-col justify-between transition-transform duration-150 hover:-translate-y-0.5"
              >
                <div>
                  <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE6]">
                    <IllustratedAsset
                      src={quest.imagePath}
                      alt={quest.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#526057] font-medium">
                      <span className="text-emerald-800 font-semibold">
                        {String(quest.order).padStart(2, '0')}. {categoryLabel(quest.category)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-amber-800 font-semibold">
                        {quest.rewardRange}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#14231A]">{quest.title}</h3>

                    <p className="text-sm text-[#4A5B51] leading-relaxed">{quest.summary}</p>

                    {quest.synergyDescription && (
                      <div
                        className={`rounded-xl px-3 py-2 text-xs flex items-start gap-1.5 ${
                          synergy.active
                            ? 'bg-amber-50 border border-amber-200 text-amber-950 font-medium'
                            : 'bg-[#FAF9F5] border border-[#EFECE4] text-[#526057]'
                        }`}
                      >
                        <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>
                          {synergy.active ? 'Synergy Ready: ' : 'Linked Bonus: '}
                          {quest.synergyDescription}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-[#F0EDE4] flex items-center justify-between gap-3">
                  {isMastered ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-800 tabular-nums">
                      <Award className="w-4 h-4 text-amber-600" aria-hidden="true" />
                      <span>Mastered · Best {formatRwfSigned(best ?? 0)}</span>
                    </span>
                  ) : isDone ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 tabular-nums">
                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                      <span>Week {weekNumber} Done · {formatRwfSigned(best ?? 0)}</span>
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-[#5C6B61]">
                      Ready for Week {weekNumber}
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectQuest(quest.id)}
                    className={`min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isDone
                        ? 'bg-[#F3F0E7] hover:bg-[#E7E3D7] text-[#14231A]'
                        : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                    }`}
                  >
                    {isDone ? 'Replay' : 'Start Quest'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
