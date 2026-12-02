import { useState } from 'react';
import type { LedgerEntry, SavingsGoal } from '../game/types';
import { SavingsGoalsView } from './SavingsGoalsView';
import { TrophyShelfView } from './TrophyShelfView';

interface GoalsAndBadgesViewProps {
  saveJarBalance: number;
  goals: SavingsGoal[];
  unlockedBadges: string[];
  ledger: LedgerEntry[];
  onContribute: (goalId: string, amount: number) => void;
  onClaimGoal: (goalId: string) => void;
  onAddGoal: (name: string, targetAmount: number) => void;
  onDeleteGoal: (goalId: string) => void;
  onResetProgress: () => void;
}

export function GoalsAndBadgesView({
  saveJarBalance,
  goals,
  unlockedBadges,
  ledger,
  onContribute,
  onClaimGoal,
  onAddGoal,
  onDeleteGoal,
  onResetProgress,
}: GoalsAndBadgesViewProps) {
  const [subTab, setSubTab] = useState<'goals' | 'trophies'>('goals');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Goals and Trophies sections"
          className="inline-flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'goals'}
            onClick={() => setSubTab('goals')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'goals'
                ? 'bg-white text-[#14231A] shadow-xs'
                : 'text-[#526057] hover:text-[#14231A]'
            }`}
          >
            Savings Goals ({goals.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'trophies'}
            onClick={() => setSubTab('trophies')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'trophies'
                ? 'bg-white text-[#14231A] shadow-xs'
                : 'text-[#526057] hover:text-[#14231A]'
            }`}
          >
            Trophies &amp; Journal ({unlockedBadges.length})
          </button>
        </div>
      </div>

      {subTab === 'goals' ? (
        <SavingsGoalsView
          saveJarBalance={saveJarBalance}
          goals={goals}
          onContribute={onContribute}
          onClaimGoal={onClaimGoal}
          onAddGoal={onAddGoal}
          onDeleteGoal={onDeleteGoal}
        />
      ) : (
        <TrophyShelfView
          unlockedBadges={unlockedBadges}
          ledger={ledger}
          onResetProgress={onResetProgress}
        />
      )}
    </div>
  );
}
