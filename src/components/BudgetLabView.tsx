import { useState } from 'react';
import { ArrowRightLeft, PiggyBank } from 'lucide-react';
import { projectAllowanceWeeks } from '../game/engine';
import { formatRwf } from '../game/questsData';
import type { JarBalances, SplitRatios } from '../game/types';

interface BudgetLabViewProps {
  jars: JarBalances;
  splitRatios: SplitRatios;
  onUpdateRatios: (ratios: SplitRatios) => void;
  onTransferSpendToSave: (amount: number) => void;
  onSimulateAllowanceDeposit: (amount: number) => void;
}

export function BudgetLabView({
  jars,
  splitRatios,
  onUpdateRatios,
  onTransferSpendToSave,
  onSimulateAllowanceDeposit,
}: BudgetLabViewProps) {
  const [weeklyAllowance, setWeeklyAllowance] = useState(5000);
  const [allowanceClaimedCount, setAllowanceClaimedCount] = useState(0);

  const handleSavePctChange = (nextSave: number) => {
    const clampedSave = Math.max(10, Math.min(80, nextSave));
    const remaining = 100 - clampedSave;
    const currentNonSave = splitRatios.spend + splitRatios.share;
    const shareRatio = currentNonSave > 0 ? splitRatios.share / currentNonSave : 0.25;
    const nextShare = Math.max(5, Math.min(remaining - 5, Math.round(remaining * shareRatio)));
    const nextSpend = remaining - nextShare;
    onUpdateRatios({ save: clampedSave, spend: nextSpend, share: nextShare });
  };

  const handleSharePctChange = (nextShare: number) => {
    const maxShare = 100 - splitRatios.save - 5;
    const clampedShare = Math.max(5, Math.min(maxShare, nextShare));
    const nextSpend = 100 - splitRatios.save - clampedShare;
    onUpdateRatios({ save: splitRatios.save, spend: nextSpend, share: clampedShare });
  };

  const projection = projectAllowanceWeeks(weeklyAllowance, splitRatios.save, 12, 0.05);
  const finalPoint = projection[projection.length - 1];
  const maxChartY = Math.max(10000, Math.ceil(finalPoint.savedWithBonus / 5000) * 5000);

  const jarScaleMax = Math.max(15000, jars.save, jars.spend, jars.share);

  const buildPolyline = (key: 'savedWithBonus' | 'savedWithoutBonus') => {
    const w = 440;
    const h = 150;
    const padX = 48;
    const padY = 16;
    return projection
      .map((pt, idx) => {
        const x = padX + (idx / (projection.length - 1)) * (w - padX - 18);
        const y = h - padY - (pt[key] / maxChartY) * (h - padY * 2);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(' ');
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#14231A]">
          3-Jar Budget Lab (RWF)
        </h1>
        <p className="text-sm text-[#4A5B51] mt-1 max-w-2xl">
          Practice deciding how every Rwandan Franc gets divided before spending it. Adjust your
          default split, move extra Spend RWF into Savings, and preview 12-week growth.
        </p>
      </div>

      {/* Live 3-Jar Visualizers */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(
          [
            {
              key: 'save' as const,
              title: 'Save Jar',
              desc: 'Big goals & future dreams',
              fillColor: '#10B981',
              strokeColor: '#065F46',
              textClass: 'text-emerald-800',
              pct: splitRatios.save,
            },
            {
              key: 'spend' as const,
              title: 'Spend Jar',
              desc: 'Supplies & small treats',
              fillColor: '#0EA5E9',
              strokeColor: '#075985',
              textClass: 'text-sky-800',
              pct: splitRatios.spend,
            },
            {
              key: 'share' as const,
              title: 'Share Jar',
              desc: 'Gifts & helping neighbors',
              fillColor: '#F59E0B',
              strokeColor: '#92400E',
              textClass: 'text-amber-800',
              pct: splitRatios.share,
            },
          ] as const
        ).map((jar) => {
          const amount = jars[jar.key];
          const fillRatio = Math.min(1, amount / jarScaleMax);
          const fillHeight = Math.round(92 * fillRatio);

          return (
            <div
              key={jar.key}
              className="bg-white border border-[#E5E2D9] rounded-2xl p-6 flex items-center justify-between gap-4"
            >
              <div>
                <p className="text-xs font-semibold text-[#526057] tabular-nums">
                  Default Split: {jar.pct}%
                </p>
                <h2 className="font-display text-xl font-bold text-[#14231A] mt-0.5">
                  {jar.title}
                </h2>
                <p className="text-xs text-[#5C6B61] mt-1">{jar.desc}</p>
                <p
                  data-testid={`jar-balance-${jar.key}`}
                  className={`font-mono text-2xl font-bold mt-4 tabular-nums ${jar.textClass}`}
                >
                  {formatRwf(amount)}
                </p>
              </div>

              <svg
                viewBox="0 0 100 130"
                className="w-24 h-28 shrink-0"
                role="img"
                aria-label={`${jar.title} containing ${formatRwf(amount)}`}
              >
                <rect
                  x="22"
                  y="14"
                  width="56"
                  height="10"
                  rx="4"
                  fill="#E5D3B3"
                  stroke="#374151"
                  strokeWidth="2.5"
                />
                <rect
                  x="16"
                  y="24"
                  width="68"
                  height="96"
                  rx="14"
                  fill="#FAF9F5"
                  stroke="#374151"
                  strokeWidth="2.5"
                />
                {fillHeight > 0 && (
                  <rect
                    x="20"
                    y={116 - fillHeight}
                    width="60"
                    height={fillHeight}
                    rx="9"
                    fill={jar.fillColor}
                    opacity="0.32"
                  />
                )}
                <circle
                  cx="50"
                  cy={Math.max(42, 102 - fillHeight * 0.5)}
                  r="12"
                  fill="#FBBF24"
                  stroke={jar.strokeColor}
                  strokeWidth="2"
                />
                <text
                  x="50"
                  y={Math.max(42, 102 - fillHeight * 0.5) + 3.5}
                  textAnchor="middle"
                  fontSize="8.5"
                  fontWeight="700"
                  fill="#78350F"
                >
                  RWF
                </text>
              </svg>
            </div>
          );
        })}
      </section>

      {/* Split Controls & 12-Week Growth Chart */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-5 bg-white border border-[#E5E2D9] rounded-2xl p-6 space-y-6">
          <div>
            <h2 className="font-display text-xl font-bold text-[#14231A]">
              Allowance Split Rules
            </h2>
            <p className="text-xs text-[#526057] mt-1">
              Set how new allowance or quest earnings get divided automatically.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm font-semibold mb-1.5 tabular-nums">
                <label htmlFor="save-pct-slider" className="text-emerald-900">
                  Save Share (%)
                </label>
                <span className="font-mono text-emerald-800">{splitRatios.save}%</span>
              </div>
              <input
                id="save-pct-slider"
                type="range"
                min={10}
                max={80}
                step={5}
                value={splitRatios.save}
                onChange={(e) => handleSavePctChange(Number(e.target.value))}
                className="w-full accent-emerald-700 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-sm font-semibold mb-1.5 tabular-nums">
                <label htmlFor="share-pct-slider" className="text-amber-900">
                  Share Portion (%)
                </label>
                <span className="font-mono text-amber-800">{splitRatios.share}%</span>
              </div>
              <input
                id="share-pct-slider"
                type="range"
                min={5}
                max={Math.max(5, 95 - splitRatios.save)}
                step={5}
                value={splitRatios.share}
                onChange={(e) => handleSharePctChange(Number(e.target.value))}
                className="w-full accent-amber-600 cursor-pointer"
              />
            </div>

            <div className="flex justify-between text-sm font-semibold pt-2 border-t border-[#EFECE4] tabular-nums">
              <span className="text-sky-900">Spend Portion (Remaining)</span>
              <span className="font-mono text-sky-800">{splitRatios.spend}%</span>
            </div>
          </div>

          <div className="pt-4 border-t border-[#EFECE4] space-y-3">
            <h3 className="text-sm font-semibold text-[#14231A]">Quick Money Moves</h3>
            <div className="flex flex-wrap gap-2.5">
              <button
                type="button"
                disabled={jars.spend < 1000}
                onClick={() => onTransferSpendToSave(1000)}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] hover:bg-[#EFECE4] disabled:opacity-40 text-xs font-semibold text-[#14231A] cursor-pointer"
              >
                <ArrowRightLeft className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Move 1,000 RWF Spend → Save</span>
              </button>

              <button
                type="button"
                disabled={allowanceClaimedCount >= 3}
                onClick={() => {
                  onSimulateAllowanceDeposit(weeklyAllowance);
                  setAllowanceClaimedCount((c) => c + 1);
                }}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
              >
                <PiggyBank className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {allowanceClaimedCount >= 3
                    ? 'Practice Allowance Maxed (3/3)'
                    : `Deposit ${formatRwf(weeklyAllowance)} (${3 - allowanceClaimedCount} left)`}
                </span>
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 flex flex-col justify-between space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-[#14231A]">
                12-Week Savings Growth Forecast
              </h2>
              <p className="text-xs text-[#526057] mt-1">
                See how saving {splitRatios.save}% of a {formatRwf(weeklyAllowance)}/week allowance
                grows with Shora’s +5% weekly bonus.
              </p>
            </div>

            <div className="min-w-[175px]">
              <label
                htmlFor="weekly-allowance-slider"
                className="block text-xs font-semibold text-[#1C241E] mb-1 tabular-nums"
              >
                Weekly Allowance: {formatRwf(weeklyAllowance)}
              </label>
              <input
                id="weekly-allowance-slider"
                type="range"
                min={2000}
                max={10000}
                step={500}
                value={weeklyAllowance}
                onChange={(e) => setWeeklyAllowance(Number(e.target.value))}
                className="w-full accent-sky-700 cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4 space-y-2">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#526057]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 bg-emerald-600 inline-block" aria-hidden="true" />
                <span>Solid Green: +5% Weekly Bonus</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-4 h-0.5 border-t-2 border-dashed border-slate-400 inline-block" aria-hidden="true" />
                <span>Dashed Gray: Plain Saving</span>
              </span>
            </div>
            <svg
              viewBox="0 0 440 165"
              className="w-full h-44"
              role="img"
              aria-label="12-week savings growth chart in RWF comparing plain saving and +5% weekly bonus"
            >
              {[0.25, 0.5, 0.75, 1].map((frac) => {
                const y = 150 - 16 - frac * (150 - 32);
                const val = Math.round(maxChartY * frac);
                return (
                  <g key={frac}>
                    <line x1="48" y1={y} x2="422" y2={y} stroke="#E5E2D9" strokeDasharray="3 3" />
                    <text x="2" y={y + 4} fontSize="9.5" fill="#6B7970" fontFamily="monospace">
                      {(val / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}

              <polyline
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2.5"
                strokeDasharray="5 4"
                points={buildPolyline('savedWithoutBonus')}
              />

              <polyline
                fill="none"
                stroke="#059669"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={buildPolyline('savedWithBonus')}
              />

              <text x="48" y="162" fontSize="10" fill="#526057">
                Week 1
              </text>
              <text x="215" y="162" fontSize="10" fill="#526057">
                Week 6
              </text>
              <text x="382" y="162" fontSize="10" fill="#526057">
                Week 12
              </text>
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E2D9] p-3.5">
              <span className="block text-xs text-[#526057]">Weekly Save Deposit</span>
              <span className="font-mono text-base font-bold text-[#14231A]">
                {formatRwf(Math.round((weeklyAllowance * splitRatios.save) / 100))}/wk
              </span>
            </div>
            <div className="rounded-xl bg-[#FAF9F5] border border-[#E5E2D9] p-3.5">
              <span className="block text-xs text-[#526057]">Plain 12-Wk Total</span>
              <span className="font-mono text-base font-bold text-slate-700">
                {formatRwf(finalPoint.savedWithoutBonus)}
              </span>
            </div>
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3.5">
              <span className="block text-xs text-emerald-900">With +5% Weekly Bonus</span>
              <span className="font-mono text-base font-bold text-emerald-800">
                {formatRwf(finalPoint.savedWithBonus)}
              </span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
