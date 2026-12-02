import { useState } from 'react';
import { CloudSun, Flame, Sun } from 'lucide-react';
import {
  computeQuestSynergy,
  simulateLemonadeRound,
  type LemonadeRoundResult,
  type WeatherType,
} from '../../game/engine';
import { ASSET_PATHS, formatRwf, formatRwfSigned } from '../../game/questsData';
import { playCoinSound, playNudgeTone, playSuccessChime } from '../../game/sound';
import type { JarBalances, QuestId, SplitRatios } from '../../game/types';
import { IllustratedAsset } from '../IllustratedAsset';
import { QuestHeaderBar } from '../QuestHeaderBar';
import { QuestSplitReward } from '../QuestSplitReward';

interface LemonadeQuestProps {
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

const WEATHER_SCHEDULE: { weather: WeatherType; label: string }[] = [
  { weather: 'sunny', label: 'Morning Kimihurura Walk · Sunny' },
  { weather: 'hot', label: 'Midday Kigali Sun · Extra Hot' },
  { weather: 'breezy', label: 'Hillside Evening · Cool Breeze' },
];

export function LemonadeQuest({
  soundEnabled,
  defaultRatios,
  completedQuests,
  onBack,
  onNavigateQuest,
  onComplete,
}: LemonadeQuestProps) {
  const [phase, setPhase] = useState<'prep' | 'selling' | 'reward'>('prep');
  const [supplyPacks, setSupplyPacks] = useState(5); // 500 RWF per pack = 4 cups
  const [cupPrice, setCupPrice] = useState<500 | 1000 | 1500>(1000);
  const [roundIndex, setRoundIndex] = useState(0);
  const [cupsRemaining, setCupsRemaining] = useState(20);
  const [revenueTotal, setRevenueTotal] = useState(0);
  const [roundLogs, setRoundLogs] = useState<LemonadeRoundResult[]>([]);

  const supplyCost = supplyPacks * 500;
  const totalCupsBought = supplyPacks * 4;
  const rawProfit = Math.max(2000, revenueTotal - supplyCost);
  const lessonMastered = rawProfit >= 9000;
  const smartBonus = lessonMastered ? 1500 : 0;
  const earnedWithBonus = rawProfit + smartBonus;
  const synergy = computeQuestSynergy('lemonade-stand', completedQuests);
  const xpReward = lessonMastered ? 65 : 45;

  const startStand = () => {
    setCupsRemaining(totalCupsBought);
    setRevenueTotal(0);
    setRoundIndex(0);
    setRoundLogs([]);
    setPhase('selling');
    playCoinSound(soundEnabled);
  };

  const runNextRound = () => {
    const current = WEATHER_SCHEDULE[roundIndex];
    const result = simulateLemonadeRound(cupPrice, cupsRemaining, current.weather);
    const nextCups = Math.max(0, cupsRemaining - result.cupsSold);
    const nextRevenue = revenueTotal + result.revenue;

    setCupsRemaining(nextCups);
    setRevenueTotal(nextRevenue);
    setRoundLogs((prev) => [...prev, result]);

    if (result.revenue > 0) {
      playCoinSound(soundEnabled);
    } else {
      playNudgeTone(soundEnabled);
    }

    if (roundIndex + 1 >= WEATHER_SCHEDULE.length) {
      playSuccessChime(soundEnabled);
      setPhase('reward');
    } else {
      setRoundIndex((prev) => prev + 1);
    }
  };

  const renderWeatherIcon = (w: WeatherType) => {
    if (w === 'hot') return <Flame className="w-4 h-4 text-amber-600" aria-hidden="true" />;
    if (w === 'sunny') return <Sun className="w-4 h-4 text-amber-500" aria-hidden="true" />;
    return <CloudSun className="w-4 h-4 text-sky-600" aria-hidden="true" />;
  };

  return (
    <div className="space-y-6">
      <QuestHeaderBar
        questId="lemonade-stand"
        completedQuests={completedQuests}
        onBack={onBack}
        onNavigateQuest={onNavigateQuest}
      />

      {phase === 'reward' ? (
        <QuestSplitReward
          questId="lemonade-stand"
          questTitle="Kimihurura Juice Stand"
          earnedAmount={earnedWithBonus}
          smartBonus={smartBonus}
          synergyBonus={synergy.bonusRwf}
          xpReward={xpReward}
          lessonMastered={lessonMastered}
          congratsHeadline="Smart Pricing & Profit Master!"
          congratsMessage="You balanced supply costs and fair 1,000 RWF cup pricing so neighbors kept buying without running out early."
          coachTip="Try stocking 5–6 packs and keeping cups around 1,000 RWF during sunny Kigali walks to hit 9,000+ RWF net profit and earn the +1,500 RWF Mastery Bonus!"
          defaultRatios={defaultRatios}
          summaryText={`You collected ${formatRwf(revenueTotal)} in sales and spent ${formatRwf(supplyCost)} on passionfruit, pineapples & cups, leaving ${formatRwf(rawProfit)} net profit.`}
          onConfirm={(split, continueNext, jumpTo) =>
            onComplete(
              earnedWithBonus + synergy.bonusRwf,
              split,
              `Kimihurura Juice Stand (${formatRwf(revenueTotal)} sales − ${formatRwf(supplyCost)} supplies)`,
              continueNext,
              lessonMastered,
              xpReward,
              jumpTo
            )
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 bg-white border border-[#E5E2D9] rounded-2xl overflow-hidden flex flex-col">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#F2EFE6]">
              <IllustratedAsset
                src={ASSET_PATHS.lemonadeStand}
                alt="Young Rwandan entrepreneur running a Kimihurura passionfruit and pineapple juice stand"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#14231A] mb-2">
                  Kimihurura Juice Stand
                </h2>
                <p className="text-sm text-[#4A5B51] leading-relaxed">
                  Smart business owners watch two numbers: how much supplies cost in RWF and what
                  price brings happy customers.
                </p>
              </div>
              <div className="mt-5 pt-4 border-t border-[#EFECE4] grid grid-cols-3 gap-3 text-center tabular-nums">
                <div>
                  <span className="block text-xs text-[#5C6B61]">Supplies</span>
                  <span className="font-mono font-bold text-[#1C241E]">{formatRwf(supplyCost)}</span>
                </div>
                <div>
                  <span className="block text-xs text-[#5C6B61]">Cups Left</span>
                  <span className="font-mono font-bold text-sky-800">
                    {phase === 'prep' ? totalCupsBought : cupsRemaining}
                  </span>
                </div>
                <div>
                  <span className="block text-xs text-[#5C6B61]">Sales</span>
                  <span className="font-mono font-bold text-emerald-800">
                    {formatRwf(revenueTotal)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#E5E2D9] rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
            {phase === 'prep' ? (
              <div className="space-y-6">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#14231A] mb-1">
                    Step 1: Stock Supplies &amp; Set Your Price
                  </h3>
                  <p className="text-sm text-[#526057]">
                    Each 500 RWF supply pack makes 4 fresh cups of passionfruit juice. Earn at least
                    9,000 RWF net profit to win the +1,500 RWF Smart-Choice Bonus!
                  </p>
                </div>

                <div className="bg-[#FAF9F5] border border-[#E5E2D9] rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <label htmlFor="supply-packs-range" className="text-sm font-semibold text-[#1C241E]">
                      Supply Packs to Buy
                    </label>
                    <span className="font-mono text-sm font-bold text-emerald-800 tabular-nums">
                      {supplyPacks} packs ({totalCupsBought} cups · {formatRwf(supplyCost)})
                    </span>
                  </div>
                  <input
                    id="supply-packs-range"
                    type="range"
                    min={2}
                    max={8}
                    step={1}
                    value={supplyPacks}
                    onChange={(e) => setSupplyPacks(Number(e.target.value))}
                    className="w-full accent-emerald-700 cursor-pointer"
                  />
                  <div className="flex justify-between text-xs text-[#6B7970] mt-1 tabular-nums">
                    <span>2 packs (1,000 RWF)</span>
                    <span>5 packs (2,500 RWF)</span>
                    <span>8 packs (4,000 RWF)</span>
                  </div>
                </div>

                <div>
                  <span className="block text-sm font-semibold text-[#1C241E] mb-2">
                    Price Per Cup
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(
                      [
                        { price: 500 as const, label: '500 RWF / cup', hint: 'Huge crowd, tiny margin' },
                        { price: 1000 as const, label: '1,000 RWF / cup', hint: 'Fair neighborhood price' },
                        { price: 1500 as const, label: '1,500 RWF / cup', hint: 'High price, fewer buyers' },
                      ] as const
                    ).map((opt) => {
                      const active = cupPrice === opt.price;
                      return (
                        <button
                          key={opt.price}
                          type="button"
                          onClick={() => setCupPrice(opt.price)}
                          className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                              : 'border-[#DCD7C9] bg-white hover:bg-[#FAF9F5] text-[#1C241E]'
                          }`}
                        >
                          <span className="block font-mono font-bold text-sm">{opt.label}</span>
                          <span className="block text-xs text-[#526057] mt-1">{opt.hint}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="button"
                    onClick={startStand}
                    className="min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition-colors cursor-pointer"
                  >
                    Open Juice Stand
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-[#526057]">
                      Round {roundIndex + 1} of {WEATHER_SCHEDULE.length}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#14231A] flex items-center gap-2 mt-0.5">
                      {renderWeatherIcon(WEATHER_SCHEDULE[roundIndex].weather)}
                      <span>{WEATHER_SCHEDULE[roundIndex].label}</span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#526057]">Adjust Price:</span>
                    {([500, 1000, 1500] as const).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setCupPrice(p)}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-mono font-bold border cursor-pointer ${
                          cupPrice === p
                            ? 'bg-emerald-700 text-white border-emerald-700'
                            : 'bg-[#FAF9F5] text-[#1C241E] border-[#D4D0C4]'
                        }`}
                      >
                        {formatRwf(p)}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3 min-h-[175px]">
                  {roundLogs.length === 0 ? (
                    <div className="space-y-3">
                      <div className="rounded-xl border border-dashed border-[#D4D0C4] bg-[#FAF9F5] p-4 text-sm text-[#526057]">
                        Pitcher is chilled and cups are stacked at {formatRwf(cupPrice)} per cup.
                        Peek at today’s forecast and serve your first group of neighbors!
                      </div>
                      <div className="grid grid-cols-3 gap-2.5 text-xs">
                        {WEATHER_SCHEDULE.map((item, idx) => (
                          <div
                            key={item.weather}
                            className={`rounded-xl border p-3 ${
                              idx === 0
                                ? 'border-amber-300 bg-amber-50/70 text-amber-950 font-semibold'
                                : 'border-[#E5E2D9] bg-[#FAF9F5] text-[#526057]'
                            }`}
                          >
                            <span className="block mb-1">Round {idx + 1}</span>
                            <span className="inline-flex items-center gap-1">
                              {renderWeatherIcon(item.weather)}
                              <span>
                                {item.weather === 'hot'
                                  ? 'Extra Hot'
                                  : item.weather === 'sunny'
                                  ? 'Sunny'
                                  : 'Breezy'}
                              </span>
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    roundLogs.map((log, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-[#E5E2D9] bg-[#FAF9F5] p-4 flex flex-wrap items-center justify-between gap-2 animate-coin-pop"
                      >
                        <div>
                          <p className="text-sm font-semibold text-[#1C241E]">
                            Round {i + 1}: Sold {log.cupsSold} of {log.demand} thirsty neighbors
                          </p>
                          <p className="text-xs text-[#526057] mt-0.5">{log.tip}</p>
                        </div>
                        <span className="font-mono font-bold text-emerald-800 tabular-nums">
                          {formatRwfSigned(log.revenue)}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#EFECE4]">
                  <span className="text-sm text-[#4A5B51] tabular-nums">
                    Estimated Profit so far:{' '}
                    <strong>{formatRwf(Math.max(0, revenueTotal - supplyCost))}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={runNextRound}
                    className="min-h-[44px] px-6 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold transition-colors cursor-pointer"
                  >
                    {roundIndex + 1 === WEATHER_SCHEDULE.length
                      ? 'Serve Final Round & Tally Profit'
                      : `Serve Round ${roundIndex + 1}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
