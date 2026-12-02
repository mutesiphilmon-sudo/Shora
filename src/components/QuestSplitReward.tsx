import { useState } from 'react';
import { ArrowRight, Award, CheckCircle2, Coins, Link2, Sparkles } from 'lucide-react';
import { splitAmountByRatios } from '../game/engine';
import { QUESTS, formatRwf, formatRwfSigned } from '../game/questsData';
import type { JarBalances, QuestDefinition, QuestId, SplitRatios } from '../game/types';

interface QuestSplitRewardProps {
  questId: QuestId;
  questTitle: string;
  earnedAmount: number;
  smartBonus?: number;
  synergyBonus?: number;
  xpReward: number;
  lessonMastered?: boolean;
  congratsHeadline?: string;
  congratsMessage?: string;
  coachTip?: string;
  defaultRatios: SplitRatios;
  summaryText: string;
  onConfirm: (split: JarBalances, continueNext?: boolean, jumpToQuestId?: QuestId) => void;
}

const PRESETS: { label: string; ratios: SplitRatios }[] = [
  { label: 'Classic 50 / 40 / 10', ratios: { save: 50, spend: 40, share: 10 } },
  { label: 'Super Saver 70 / 20 / 10', ratios: { save: 70, spend: 20, share: 10 } },
  { label: 'Generous 40 / 30 / 30', ratios: { save: 40, spend: 30, share: 30 } },
];

export function QuestSplitReward({
  questId,
  questTitle,
  earnedAmount,
  smartBonus = 0,
  synergyBonus = 0,
  xpReward,
  lessonMastered = false,
  congratsHeadline,
  congratsMessage,
  coachTip,
  defaultRatios,
  summaryText,
  onConfirm,
}: QuestSplitRewardProps) {
  const totalReward = earnedAmount + synergyBonus;
  const [split, setSplit] = useState<JarBalances>(() =>
    splitAmountByRatios(totalReward, defaultRatios)
  );

  const stepAmount = totalReward >= 1500 ? 500 : 100;
  const currentDef = QUESTS.find((q) => q.id === questId);
  const currentIdx = QUESTS.findIndex((q) => q.id === questId);
  const nextQuest = QUESTS[(currentIdx + 1) % QUESTS.length];
  const connectedQuests: QuestDefinition[] = (currentDef?.relatedQuestIds ?? [])
    .map((id) => QUESTS.find((q) => q.id === id))
    .filter((q): q is QuestDefinition => Boolean(q))
    .filter((q) => q.id !== nextQuest.id)
    .slice(0, 2);

  const adjustJar = (jar: keyof JarBalances, delta: number) => {
    setSplit((prev) => {
      if (delta > 0) {
        const others = (['spend', 'save', 'share'] as const).filter((k) => k !== jar);
        const donor = others.sort((a, b) => prev[b] - prev[a])[0];
        const move = Math.min(delta, prev[donor]);
        if (move <= 0) return prev;
        return {
          ...prev,
          [jar]: prev[jar] + move,
          [donor]: prev[donor] - move,
        };
      } else {
        const remove = Math.min(Math.abs(delta), prev[jar]);
        if (remove <= 0) return prev;
        const recipient = jar === 'save' ? 'spend' : 'save';
        return {
          ...prev,
          [jar]: prev[jar] - remove,
          [recipient]: prev[recipient] + remove,
        };
      }
    });
  };

  return (
    <div className="bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-8 shadow-sm animate-coin-pop space-y-6">
      {/* Lesson Well Learned Congratulations Banner */}
      {lessonMastered ? (
        <div
          role="status"
          className="rounded-2xl border-2 border-emerald-500/40 bg-gradient-to-r from-emerald-50 via-amber-50/70 to-emerald-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-emerald-700 text-amber-200 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-emerald-800">
                Congratulations! Lesson Well Learned
              </p>
              <h4 className="font-display text-lg sm:text-xl font-bold text-[#14231A]">
                {congratsHeadline ?? 'Smart Financial Choice Mastered!'}
              </h4>
              <p className="text-sm text-[#36473D] mt-0.5">
                {congratsMessage ??
                  'You picked one of the smartest money options in Kigali and unlocked an extra reward!'}
              </p>
            </div>
          </div>
          {smartBonus > 0 && (
            <div className="bg-white border border-emerald-300 rounded-xl px-4 py-2.5 text-right shrink-0">
              <span className="block text-[11px] font-semibold text-emerald-800">
                Smart-Choice Bonus
              </span>
              <span className="font-mono text-lg font-bold text-emerald-800 tabular-nums">
                {formatRwfSigned(smartBonus)}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-xs font-bold text-amber-900">Guide Aline Tip · Quest Completed!</p>
            <p className="text-sm text-amber-950 mt-0.5">
              {coachTip ??
                'You finished the quest! Replay and choose the highest-value options to unlock the Smart-Choice Bonus & Congratulations Banner.'}
            </p>
          </div>
        </div>
      )}

      {/* Main summary & total RWF earned */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#EFECE4]">
        <div>
          <p className="text-xs font-semibold text-emerald-800 mb-1">
            Quest Complete · +{xpReward} XP {lessonMastered ? '(Includes +20 Mastery XP)' : ''}
          </p>
          <h3 className="font-display text-2xl font-bold text-[#14231A]">{questTitle}</h3>
          <p className="text-sm text-[#4A5B51] mt-1 max-w-xl">{summaryText}</p>
          {synergyBonus > 0 && (
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 mt-2">
              <Link2 className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              <span>
                Connected Quest Synergy Bonus: {formatRwfSigned(synergyBonus)}!
              </span>
            </p>
          )}
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 text-right shrink-0">
          <span className="block text-xs font-medium text-amber-900">Total RWF Earned</span>
          <span className="font-mono text-2xl font-bold text-amber-800 tabular-nums">
            {formatRwfSigned(totalReward)}
          </span>
        </div>
      </div>

      {/* 3-Jar Split Controls */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h4 className="font-semibold text-sm text-[#1C241E]">
            Split your {formatRwf(totalReward)} into your three jars:
          </h4>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setSplit(splitAmountByRatios(totalReward, preset.ratios))}
                className="px-3 py-1.5 rounded-lg border border-[#DCD7C9] bg-[#FAF9F5] hover:bg-[#EFECE4] text-xs font-semibold text-[#303E35] transition-colors cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          {(
            [
              {
                key: 'save' as const,
                label: 'Save Jar',
                sub: 'Future big goals',
                color: 'text-emerald-800',
                bg: 'bg-emerald-50/60 border-emerald-200',
              },
              {
                key: 'spend' as const,
                label: 'Spend Jar',
                sub: 'Supplies & treats',
                color: 'text-sky-800',
                bg: 'bg-sky-50/60 border-sky-200',
              },
              {
                key: 'share' as const,
                label: 'Share Jar',
                sub: 'Helping neighbors',
                color: 'text-amber-800',
                bg: 'bg-amber-50/60 border-amber-200',
              },
            ] as const
          ).map((item) => (
            <div key={item.key} className={`rounded-xl border p-4 ${item.bg}`}>
              <div className="flex items-center justify-between mb-1">
                <span className="font-semibold text-sm text-[#1C241E]">{item.label}</span>
                <span className={`font-mono text-lg font-bold tabular-nums ${item.color}`}>
                  {formatRwf(split[item.key])}
                </span>
              </div>
              <p className="text-xs text-[#526057] mb-3">{item.sub}</p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Remove ${formatRwf(stepAmount)} from ${item.label}`}
                  onClick={() => adjustJar(item.key, -stepAmount)}
                  disabled={split[item.key] <= 0}
                  className="flex-1 min-h-[36px] rounded-lg border border-[#D4D0C4] bg-white text-xs font-bold text-[#1C241E] disabled:opacity-40 hover:bg-[#FAF9F5] cursor-pointer"
                >
                  −{stepAmount}
                </button>
                <button
                  type="button"
                  aria-label={`Add ${formatRwf(stepAmount)} to ${item.label}`}
                  onClick={() => adjustJar(item.key, stepAmount)}
                  disabled={split[item.key] >= totalReward}
                  className="flex-1 min-h-[36px] rounded-lg border border-[#D4D0C4] bg-white text-xs font-bold text-[#1C241E] disabled:opacity-40 hover:bg-[#FAF9F5] cursor-pointer"
                >
                  +{stepAmount}
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Intertwined Next-Step Navigation */}
        <div className="pt-4 border-t border-[#EFECE4] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {connectedQuests.map((cq) => (
              <button
                key={cq.id}
                type="button"
                onClick={() => onConfirm(split, true, cq.id)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-emerald-700/30 bg-emerald-50 hover:bg-emerald-100 text-xs font-semibold text-emerald-900 transition-colors cursor-pointer"
              >
                <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Bank &amp; Jump: {cq.title}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 ml-auto">
            <button
              type="button"
              onClick={() => onConfirm(split, false)}
              className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-[#14231A] font-semibold transition-colors cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>Bank &amp; View Map</span>
            </button>

            <button
              type="button"
              onClick={() => onConfirm(split, true)}
              className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
            >
              <Coins className="w-4 h-4 text-amber-200" aria-hidden="true" />
              <span>Bank &amp; Next: {nextQuest.title.split(':')[0]}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
