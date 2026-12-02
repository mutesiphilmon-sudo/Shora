import { useState, type FormEvent } from 'react';
import { CheckCircle2, Plus, Target, Trash2 } from 'lucide-react';
import { formatRwf } from '../game/questsData';
import type { SavingsGoal } from '../game/types';

interface SavingsGoalsViewProps {
  saveJarBalance: number;
  goals: SavingsGoal[];
  onContribute: (goalId: string, amount: number) => void;
  onClaimGoal: (goalId: string) => void;
  onAddGoal: (name: string, targetAmount: number) => void;
  onDeleteGoal: (goalId: string) => void;
}

export function SavingsGoalsView({
  saveJarBalance,
  goals,
  onContribute,
  onClaimGoal,
  onAddGoal,
  onDeleteGoal,
}: SavingsGoalsViewProps) {
  const [goalName, setGoalName] = useState('');
  const [goalTarget, setGoalTarget] = useState('10000');
  const [formError, setFormError] = useState<string | null>(null);

  const handleCreateGoal = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = goalName.trim();
    const numericTarget = Number(goalTarget);

    if (!trimmed) {
      setFormError('Please type a name for your savings goal.');
      return;
    }
    if (!Number.isFinite(numericTarget) || numericTarget < 1000 || numericTarget > 250000) {
      setFormError('Choose a goal target between 1,000 RWF and 250,000 RWF.');
      return;
    }

    setFormError(null);
    onAddGoal(trimmed, Math.round(numericTarget));
    setGoalName('');
    setGoalTarget('10000');
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#14231A]">
            Savings Goals Workshop (RWF)
          </h1>
          <p className="text-sm text-[#4A5B51] mt-1">
            Move RWF from your <strong>Save Jar</strong> into real Kigali goals you want to
            achieve.
          </p>
        </div>

        <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-2.5 tabular-nums">
          <span className="text-xs font-medium text-emerald-900 mr-2">Available in Save Jar</span>
          <span className="font-mono text-lg font-bold text-emerald-800">
            {formatRwf(saveJarBalance)}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleCreateGoal}
        noValidate
        className="bg-white border border-[#E5E2D9] rounded-2xl p-5 sm:p-6"
      >
        <h2 className="font-display text-lg font-bold text-[#14231A] mb-3">
          Create a New Savings Goal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
          <div className="sm:col-span-6">
            <label
              htmlFor="new-goal-name"
              className="block text-xs font-semibold text-[#3C4A41] mb-1.5"
            >
              What are you saving for?
            </label>
            <input
              id="new-goal-name"
              type="text"
              maxLength={40}
              value={goalName}
              onChange={(e) => {
                setGoalName(e.target.value);
                setFormError(null);
              }}
              placeholder="e.g., Science Telescope"
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] text-sm text-[#14231A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="sm:col-span-3">
            <label
              htmlFor="new-goal-target"
              className="block text-xs font-semibold text-[#3C4A41] mb-1.5"
            >
              Goal Price (RWF)
            </label>
            <input
              id="new-goal-target"
              type="number"
              min={1000}
              max={250000}
              step={500}
              value={goalTarget}
              onChange={(e) => {
                setGoalTarget(e.target.value);
                setFormError(null);
              }}
              className="w-full min-h-[44px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] font-mono text-sm text-[#14231A] focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="sm:col-span-3">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Add Goal</span>
            </button>
          </div>
        </div>

        {formError && (
          <p role="alert" className="text-xs font-semibold text-red-700 mt-3">
            {formError}
          </p>
        )}
      </form>

      {goals.length === 0 ? (
        <div className="bg-white border border-dashed border-[#D4D0C4] rounded-2xl p-10 text-center">
          <Target className="w-8 h-8 text-emerald-700 mx-auto mb-2" aria-hidden="true" />
          <p className="font-semibold text-[#14231A]">No savings goals yet</p>
          <p className="text-sm text-[#526057] mt-1">
            Add your first goal above to start turning quest RWF into real milestones.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {goals.map((goal) => {
            const pct = Math.min(
              100,
              Math.round((goal.savedAmount / Math.max(1, goal.targetAmount)) * 100)
            );
            const remaining = Math.max(0, goal.targetAmount - goal.savedAmount);
            const isReadyToClaim = !goal.claimed && goal.savedAmount >= goal.targetAmount;

            return (
              <article
                key={goal.id}
                className="bg-white border border-[#E5E2D9] rounded-2xl p-6 flex flex-col justify-between space-y-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#526057] mb-1 tabular-nums">
                        {goal.claimed
                          ? 'Achieved · Claimed'
                          : isReadyToClaim
                          ? 'Target Reached · Ready to Claim'
                          : `${pct}% funded · ${formatRwf(remaining)} to go`}
                      </p>
                      <h3 className="font-display text-xl font-bold text-[#14231A]">
                        {goal.name}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteGoal(goal.id)}
                      aria-label={`Remove ${goal.name}`}
                      className="p-2 rounded-lg text-[#75827A] hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-sm font-semibold mb-1.5 tabular-nums">
                      <span className="font-mono text-emerald-800">
                        {formatRwf(goal.savedAmount)}
                      </span>
                      <span className="font-mono text-[#526057]">
                        {formatRwf(goal.targetAmount)}
                      </span>
                    </div>
                    <div className="h-3 w-full rounded-full bg-[#EAE6DA] overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          goal.claimed ? 'bg-amber-500' : 'bg-emerald-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {goal.claimed ? (
                  <div className="flex items-center gap-2 text-sm font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    <span>Congratulations! Goal Unlocked &amp; Celebrated!</span>
                  </div>
                ) : isReadyToClaim ? (
                  <button
                    type="button"
                    onClick={() => onClaimGoal(goal.id)}
                    className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors cursor-pointer"
                  >
                    Claim Goal (+50 XP &amp; Badge)
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-[#F0EDE4]">
                    <button
                      type="button"
                      disabled={saveJarBalance < 500}
                      onClick={() => onContribute(goal.id, 500)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#EFECE4] disabled:opacity-40 text-xs font-mono font-bold text-[#14231A] cursor-pointer"
                    >
                      +500 RWF
                    </button>
                    <button
                      type="button"
                      disabled={saveJarBalance < 1000}
                      onClick={() => onContribute(goal.id, 2000)}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#EFECE4] disabled:opacity-40 text-xs font-mono font-bold text-[#14231A] cursor-pointer"
                    >
                      +2,000 RWF
                    </button>
                    <button
                      type="button"
                      disabled={saveJarBalance < 100}
                      onClick={() => onContribute(goal.id, Math.min(saveJarBalance, remaining))}
                      className="flex-1 min-h-[40px] px-4 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
                    >
                      Add Save RWF ({formatRwf(Math.min(saveJarBalance, remaining))})
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
