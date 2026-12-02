import { useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { ASSET_PATHS } from '../game/questsData';
import { IllustratedAsset } from './IllustratedAsset';

interface WelcomeScreenProps {
  initialName: string;
  onStart: (explorerName: string) => void;
}

export function WelcomeScreen({ initialName, onStart }: WelcomeScreenProps) {
  const [name, setName] = useState(initialName);

  const handleStart = () => {
    const trimmed = name.trim() || 'Keza';
    onStart(trimmed);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        if (e.key === 'Enter') {
          e.preventDefault();
          handleStart();
        }
        return;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#FAF9F5] flex items-center">
      <div className="absolute inset-0">
        <IllustratedAsset
          src={ASSET_PATHS.heroIsland}
          alt="Sunlit Kigali hillside neighborhood with colorful market kiosks, jacaranda trees, and families"
          className="h-full w-full object-cover object-center"
          fallbackTitle="Kigali Adventure Hills"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#FAF9F5]/95 via-[#FAF9F5]/82 to-transparent"
          aria-hidden="true"
        />
      </div>

      <main className="relative z-10 w-full max-w-6xl mx-auto px-6 sm:px-10 py-12">
        <div className="max-w-lg">
          <div className="flex items-center gap-3 mb-5">
            <svg viewBox="0 0 44 44" className="w-11 h-11 shrink-0" aria-hidden="true">
              <circle cx="22" cy="22" r="20" fill="#047857" stroke="#064E3B" strokeWidth="2.5" />
              <circle cx="22" cy="22" r="15" fill="#10B981" opacity="0.25" />
              <path
                d="M22 31V18M22 21c-4.5 0-7-2.8-7-6.5 4.2 0 7 2.4 7 6.5Zm0 2c4.5 0 7-2.8 7-6.5-4.2 0-7 2.4-7 6.5Z"
                stroke="#FEF3C7"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
              <circle cx="22" cy="12.5" r="2.5" fill="#FBBF24" stroke="#78350F" strokeWidth="1.5" />
            </svg>
            <span className="font-display text-2xl font-bold tracking-tight text-[#143325]">
              Shora
            </span>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight text-[#14231A] leading-[1.08] mb-4 [text-wrap:balance]">
            Earn, budget, and grow your RWF in Kigali.
          </h1>

          <p className="text-base sm:text-lg text-[#36473D] leading-relaxed mb-7">
            Complete 10 intertwined quests across Kimihurura, Kimironko Market, Nyabugogo, Remera,
            and Inema—make smart choices to earn bonus RWF and grow your Save, Spend, and Share jars.
          </p>

          <div className="bg-white/95 border border-[#E2DFD5] rounded-2xl p-5 shadow-sm mb-6">
            <label
              htmlFor="explorer-name-input"
              className="block text-sm font-semibold text-[#1C241E] mb-2"
            >
              Explorer Name
            </label>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                id="explorer-name-input"
                type="text"
                maxLength={24}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="flex-1 min-h-[44px] px-4 py-2.5 rounded-xl border border-[#D4D0C4] bg-[#FAF9F5] text-[#1C241E] font-medium focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
              />
              <button
                type="button"
                data-start="true"
                onClick={handleStart}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 active:scale-[0.98] text-white font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-800"
              >
                <span>Start Adventure</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#4A5B51] font-medium">
            10 Intertwined RWF Quests · Smart-Choice Bonuses · Continuous Weekly Play
          </p>
        </div>
      </main>
    </div>
  );
}
