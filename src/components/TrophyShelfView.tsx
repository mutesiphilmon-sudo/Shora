import { useState } from 'react';
import { Award, Lock, RotateCcw } from 'lucide-react';
import { BADGES, formatRwfSigned } from '../game/questsData';
import type { LedgerEntry } from '../game/types';

interface TrophyShelfViewProps {
  unlockedBadges: string[];
  ledger: LedgerEntry[];
  onResetProgress: () => void;
}

export function TrophyShelfView({
  unlockedBadges,
  ledger,
  onResetProgress,
}: TrophyShelfViewProps) {
  const [ledgerFilter, setLedgerFilter] = useState<'all' | 'earn' | 'save' | 'goal'>('all');
  const [confirmingReset, setConfirmingReset] = useState(false);

  const visibleEntries =
    ledgerFilter === 'all' ? ledger : ledger.filter((item) => item.category === ledgerFilter);

  const accentBg = (accent: 'emerald' | 'amber' | 'sky', unlocked: boolean) => {
    if (!unlocked) return 'bg-[#F3F0E7] border-[#E2DFD5] text-[#6B7970]';
    if (accent === 'amber') return 'bg-amber-50/80 border-amber-200 text-amber-950';
    if (accent === 'sky') return 'bg-sky-50/80 border-sky-200 text-sky-950';
    return 'bg-emerald-50/80 border-emerald-200 text-emerald-950';
  };

  return (
    <div className="space-y-10">
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#14231A]">
              Trophy Shelf &amp; Money Journal
            </h1>
            <p className="text-sm text-[#4A5B51] mt-1">
              Unlocked {unlockedBadges.length} of {BADGES.length} Kigali financial explorer badges.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {BADGES.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 flex items-start gap-4 ${accentBg(
                  badge.accent,
                  unlocked
                )}`}
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 border ${
                    unlocked
                      ? 'bg-white border-amber-300 text-amber-700'
                      : 'bg-[#E9E5DA] border-[#D8D3C5] text-[#7D8A82]'
                  }`}
                >
                  {unlocked ? (
                    <Award className="w-6 h-6" aria-hidden="true" />
                  ) : (
                    <Lock className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>

                <div>
                  <p className="text-xs font-semibold mb-0.5">
                    {unlocked ? 'Unlocked' : 'Locked'} · {badge.requirementLabel}
                  </p>
                  <h2 className="font-display text-lg font-bold text-[#14231A]">{badge.title}</h2>
                  <p className="text-xs text-[#4A5B51] mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14231A]">Money Journal (RWF)</h2>
            <p className="text-xs text-[#526057] mt-0.5">
              Every RWF earned, saved, and allocated is recorded here.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EFECE4] rounded-xl">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'earn', label: 'Earned' },
                { id: 'save', label: 'Saved' },
                { id: 'goal', label: 'Goals' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setLedgerFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  ledgerFilter === tab.id
                    ? 'bg-white text-[#14231A] shadow-xs'
                    : 'text-[#526057] hover:text-[#14231A]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {visibleEntries.length === 0 ? (
          <p className="text-sm text-[#526057] py-6 text-center">
            No entries in this category yet. Complete a quest or deposit toward a goal!
          </p>
        ) : (
          <div className="divide-y divide-[#EFECE4]">
            {visibleEntries.map((entry) => (
              <div
                key={entry.id}
                className="py-3.5 flex items-center justify-between gap-4 text-sm tabular-nums"
              >
                <div>
                  <p className="font-semibold text-[#14231A]">{entry.title}</p>
                  <p className="text-xs text-[#5C6B61]">
                    {entry.category.toUpperCase()} · {entry.timestamp}
                  </p>
                </div>
                <span className="font-mono font-bold text-emerald-800 shrink-0">
                  {formatRwfSigned(entry.amount)}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#E5E2D9]">
        <p className="text-xs text-[#5C6B61]">
          Your progress saves automatically on this device.
        </p>

        {confirmingReset ? (
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-red-800">Start completely fresh?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmingReset(false);
              }}
              className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-800 text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmingReset(false)}
              className="px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-white text-xs font-semibold text-[#1C241E] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmingReset(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-white hover:bg-[#FAF9F5] text-xs font-semibold text-[#3C4A41] cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset Adventure</span>
          </button>
        )}
      </section>
    </div>
  );
}
