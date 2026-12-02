import { useState } from 'react';
import { AlertCircle, Hammer } from 'lucide-react';
import { computeQuestSynergy, evaluateTreehouseRepair } from '../../game/engine';
import { ASSET_PATHS, REPAIR_SUPPLIERS, formatRwf } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface TreehouseRepairQuestProps {
  soundEnabled: boolean;
  defaultRatios: SplitRatios;
  completedQuests: QuestId[];
  onBack: () => void;
  onNavigateQuest: (id: QuestId) => void;
  onComplete: (
    earned: number,
    split: JarBalances,
    summary: string,
    continueNext?: boolean,
    lessonMastered?: boolean,
    xpReward?: number,
    jumpToQuestId?: QuestId
  ) => void;
}

const GRANT_BUDGET = 12500;

export function TreehouseRepairQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: TreehouseRepairQuestProps) {
  const [selections, setSelections] = useState<
    Partial<Record<'timber' | 'paint' | 'nails', string>>
  >({});
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const evaluation = evaluateTreehouseRepair(selections, REPAIR_SUPPLIERS, GRANT_BUDGET);
  const synergy = computeQuestSynergy('treehouse-repair', completedQuests);
  const baseEarned = 3000 + Math.max(0, evaluation.leftover);
  const totalEarned = baseEarned + evaluation.smartBonus;
  const xpReward = evaluation.lessonMastered ? 75 : 55;

  const selectOption = (material: 'timber' | 'paint' | 'nails', optionId: string) => {
    setErrorMsg(null);
    playCoinSound(soundEnabled);
    setSelections((prev) => ({ ...prev, [material]: optionId }));
  };

  const handleBuild = () => {
    if (!evaluation.valid) {
      setErrorMsg(evaluation.issues[0] ?? 'Check your material choices and budget.');
      playNudgeTone(soundEnabled);
      return;
    }
    playSuccessChime(soundEnabled);
    setDone(true);
  };

  const groups: { key: 'timber' | 'paint' | 'nails'; title: string }[] = [
    { key: 'timber', title: '1. Roof Timber' },
    { key: 'paint', title: '2. Weatherproof Paint' },
    { key: 'nails', title: '3. Fasteners & Nails' },
  ];

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="treehouse-repair"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {done ? (
        <QuestSplitReward
          questId="treehouse-repair"
          questTitle="Hillside Craft Kiosk Repair"
          earnedAmount={totalEarned}
          smartBonus={evaluation.smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={evaluation.lessonMastered}
          congratsHeadline="Smart Comparison Builder!"
          congratsMessage={`You picked durable, rainproof materials without overpaying for fancy packaging, saving ${formatRwf(evaluation.leftover)} + a +2,000 RWF Value Builder Bonus!`}
          coachTip="Compare options to find sturdy mid-price bundles that leave at least 3,000 RWF of your grant unspent for the +2,000 RWF Value Builder Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`Sturdy materials cost ${formatRwf(evaluation.totalCost)} out of your ${formatRwf(GRANT_BUDGET)} grant! You saved ${formatRwf(evaluation.leftover)} plus earned a +3,000 RWF Builder Bonus.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              totalEarned + synergy.bonusRwf,
              split,
              'Hillside Craft Kiosk Repair Grant Savings',
              continueNext,
              evaluation.lessonMastered,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE6]">
              <IllustratedAsset
                src={ASSET_PATHS.treehouseWorkshop}
                alt="Kigali hillside wooden craft workshop overlooking green hills"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 space-y-3">
              <h2 className="font-display text-2xl font-bold text-[#14231A]">
                Kiosk Grant: {formatRwf(GRANT_BUDGET)}
              </h2>
              <p className="text-sm text-[#4A5B51]">
                Pick sturdy materials that won’t fail in Kigali rain, without overpaying for fancy
                packaging. Save 3,000+ RWF of grant money for a Smart-Choice Bonus!
              </p>
              <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 tabular-nums text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#526057]">Selected Total</span>
                  <span
                    className={`font-mono font-bold ${
                      evaluation.withinBudget ? 'text-[#14231A]' : 'text-red-700'
                    }`}
                  >
                    {formatRwf(evaluation.totalCost)} / {formatRwf(GRANT_BUDGET)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526057]">Grant Leftover</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {formatRwf(Math.max(0, evaluation.leftover))}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-6">
            {groups.map((group) => {
              const options = REPAIR_SUPPLIERS.filter((o) => o.material === group.key);
              return (
                <div key={group.key}>
                  <h3 className="font-semibold text-sm text-[#14231A] mb-2.5">{group.title}</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {options.map((opt) => {
                      const active = selections[group.key] === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => selectOption(group.key, opt.id)}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-emerald-700 bg-emerald-50/70'
                              : 'border-[#E2DFD5] bg-[#FAF9F5] hover:bg-[#F1EEE5]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-semibold text-sm text-[#14231A]">
                              {opt.label}
                            </span>
                            <span className="font-mono font-bold text-xs text-amber-800 shrink-0">
                              {formatRwf(opt.price)}
                            </span>
                          </div>
                          <p className="text-xs text-[#526057]">{opt.note}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            {errorMsg && (
              <div
                role="alert"
                className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-900"
              >
                <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-[#EFECE4]">
              <button
                type="button"
                onClick={handleBuild}
                className="inline-flex items-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
              >
                <Hammer className="w-4 h-4" aria-hidden="true" />
                <span>Repair Kiosk &amp; Collect Savings</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
