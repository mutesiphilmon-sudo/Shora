import { Volume2, VolumeX } from 'lucide-react';
import { calculateLevelInfo, getTotalCoins } from '../game/engine';
import { formatRwf } from '../game/questsData';
import type { AppView, JarBalances } from '../game/types';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarAndHudProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onPrimaryAction: () => void;
  primaryActionLabel: string;
  explorerName: string;
  weekNumber: number;
  jars: JarBalances;
  xp: number;
  completedCount: number;
  totalQuests: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'quests', label: 'Quests' },
  { id: 'quizzes', label: 'Quizzes' },
  { id: 'budget-lab', label: 'Budget Lab' },
  { id: 'goals', label: 'Goals' },
  { id: 'dashboard', label: 'Dashboard' },
];

export function TopBarAndHud({
  activeView,
  onSelectView,
  onPrimaryAction,
  primaryActionLabel,
  explorerName,
  weekNumber,
  jars,
  xp,
  completedCount,
  totalQuests,
  soundEnabled,
  onToggleSound,
}: TopBarAndHudProps) {
  const levelInfo = calculateLevelInfo(xp);
  const totalCoins = getTotalCoins(jars);

  return (
    <div className="bg-white border-b border-[#E5E2D9]">
      <header className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => onSelectView('quests')}
          className="font-display text-xl font-bold tracking-tight text-[#143325] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 rounded"
        >
          Shora
        </button>

        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-emerald-700 ${
                  isActive
                    ? 'border-emerald-700 text-emerald-900'
                    : 'border-transparent text-[#526057] hover:text-[#1C241E] hover:border-[#C8C3B4]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
          >
            {primaryActionLabel}
          </button>
        </div>
      </header>

      <nav
        aria-label="Mobile navigation"
        className="md:hidden border-t border-[#EFECE4] px-4 py-2 flex items-center justify-between gap-2 overflow-x-auto"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? 'bg-emerald-50 text-emerald-900'
                  : 'text-[#526057] hover:text-[#1C241E]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="bg-[#F6F4EC] border-t border-[#EAE6DA]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            <span className="font-semibold text-[#1C241E]">
              {explorerName}{' '}
              <span className="text-[#5C6B61] font-normal">
                · Level {levelInfo.level} {levelInfo.title}
              </span>
            </span>
            <span className="text-[#6B7970] text-xs font-medium tabular-nums">
              Week {weekNumber} · Quests {completedCount}/{totalQuests} · {xp} XP
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-4 sm:gap-5">
            <div className="flex flex-wrap items-center gap-3 sm:gap-4 text-xs sm:text-sm tabular-nums">
              <div title="Money saved for big goals">
                <span className="text-xs text-[#526057] mr-1">Save</span>
                <span className="font-mono font-bold text-emerald-800">{formatRwf(jars.save)}</span>
              </div>
              <span className="text-[#D4D0C4]" aria-hidden="true">/</span>
              <div title="Money ready for everyday spending">
                <span className="text-xs text-[#526057] mr-1">Spend</span>
                <span className="font-mono font-bold text-sky-800">{formatRwf(jars.spend)}</span>
              </div>
              <span className="text-[#D4D0C4]" aria-hidden="true">/</span>
              <div title="Money set aside for helping others">
                <span className="text-xs text-[#526057] mr-1">Share</span>
                <span className="font-mono font-bold text-amber-800">{formatRwf(jars.share)}</span>
              </div>
              <span className="text-[#D4D0C4]" aria-hidden="true">·</span>
              <div>
                <span className="text-xs text-[#526057] mr-1">Total</span>
                <span
                  data-testid="total-coins-readout"
                  className="font-mono font-bold text-[#14231A]"
                >
                  {formatRwf(totalCoins)}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <PWAInstallButton />
              <button
                type="button"
                onClick={onToggleSound}
                aria-label={soundEnabled ? 'Mute sound effects' : 'Enable sound effects'}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[#DCD7C9] bg-white hover:bg-[#FAF9F5] text-xs font-medium text-[#3C4A41] transition-colors cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-[#75827A]" aria-hidden="true" />
                )}
                <span className="whitespace-nowrap">{soundEnabled ? 'Sound On' : 'Muted'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
