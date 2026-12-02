import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, Dices, Search, Loader2, Zap } from 'lucide-react';
import { FALLBACK_CHASE_CARDS, SWOLEZWOLE_PARODY_CARD } from '../data/cards';
import { soundEngine } from '../lib/sound';
import { ChaseCard } from '../types/game';
import { ChaseCardVisual } from './CardVisual';

interface ChaseSetupProps {
  onSelectCard: (card: ChaseCard) => void;
}

const DEFAULT_BUZZWOLE_INDEX = Math.max(
  0,
  FALLBACK_CHASE_CARDS.findIndex((c) => c.id === SWOLEZWOLE_PARODY_CARD.id)
);

export function ChaseSetup({ onSelectCard }: ChaseSetupProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<ChaseCard[]>(FALLBACK_CHASE_CARDS);
  const [searching, setSearching] = useState(false);
  const [searchSource, setSearchSource] = useState<'local' | 'api'>('local');
  const [searchNotice, setSearchNotice] = useState<string | null>(null);

  // Blur Sotong Roulette state — defaults to Buzzwole
  const [isSpinning, setIsSpinning] = useState(false);
  const [rouletteIndex, setRouletteIndex] = useState(DEFAULT_BUZZWOLE_INDEX);
  const spinTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = query.trim();

    if (trimmed.length === 0) {
      setResults(FALLBACK_CHASE_CARDS);
      setSearchSource('local');
      setSearchNotice(null);
      return;
    }

    const localMatches = FALLBACK_CHASE_CARDS.filter(
      (c) =>
        c.name.toLowerCase().includes(trimmed.toLowerCase()) ||
        c.setName.toLowerCase().includes(trimmed.toLowerCase())
    );

    if (trimmed.length < 2) {
      setResults(localMatches.length ? localMatches : FALLBACK_CHASE_CARDS);
      setSearchSource('local');
      return;
    }

    setSearching(true);
    setSearchNotice(null);

    try {
      const res = await fetch(`/api/cards/search?q=${encodeURIComponent(trimmed)}`);
      if (!res.ok) throw new Error('Search failed');
      const data = await res.json();

      if (Array.isArray(data.cards) && data.cards.length > 0) {
        setResults(data.cards);
        setSearchSource('api');
      } else if (localMatches.length > 0) {
        setResults(localMatches);
        setSearchSource('local');
        setSearchNotice('Pokémon TCG API was slow — showing instant local grails instead.');
      } else {
        setResults(FALLBACK_CHASE_CARDS);
        setSearchSource('local');
        setSearchNotice(`No exact hits for "${trimmed}" — showing top local grails instead.`);
      }
    } catch {
      setResults(localMatches.length ? localMatches : FALLBACK_CHASE_CARDS);
      setSearchSource('local');
      setSearchNotice('Live TCG API timed out — using fast local Singapore grails.');
    } finally {
      setSearching(false);
    }
  };

  const triggerBlurSotongRoulette = () => {
    if (isSpinning) return;
    setIsSpinning(true);
    spinTimersRef.current.forEach((id) => window.clearTimeout(id));
    spinTimersRef.current = [];

    const pool = FALLBACK_CHASE_CARDS;
    const totalTicks = 22;
    const finalIndex = Math.floor(Math.random() * pool.length);

    let elapsed = 0;
    for (let step = 0; step <= totalTicks; step++) {
      const progress = step / totalTicks;
      const delay = Math.round(45 + progress * progress * 175);
      elapsed += delay;

      const timerId = window.setTimeout(() => {
        const idx =
          step === totalTicks
            ? finalIndex
            : (finalIndex + (totalTicks - step)) % pool.length;
        setRouletteIndex(idx);
        soundEngine.playTick(540 + step * 20);

        if (step === totalTicks) {
          const finalizeId = window.setTimeout(() => {
            setIsSpinning(false);
            onSelectCard(pool[finalIndex]);
          }, 340);
          spinTimersRef.current.push(finalizeId);
        }
      }, elapsed);

      spinTimersRef.current.push(timerId);
    }
  };

  const rouletteCard = FALLBACK_CHASE_CARDS[rouletteIndex] ?? SWOLEZWOLE_PARODY_CARD;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16 space-y-8">
      {/* Hero Setup Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-[#111520] border border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs font-mono-tabular text-[#F5B700] tracking-wide">
              Step 1 of 2 · Pick Your Poison
            </p>
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl tracking-tight text-white [text-wrap:balance] leading-[1.08]">
              Choose the grail that will destroy your wallet tonight.
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Singapore&apos;s #1 Pokémon TCG Pain Simulator. Start right away with the default
              Buzzwole chase card, or pick any other card below and shuffle it into 60 sealed Oripa packs.
            </p>
          </div>

          {/* Search Form */}
          <form onSubmit={handleSearch} className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search Pokémon TCG API (e.g. Charizard, Umbreon, Mew, Gengar)..."
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#090B10] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#00E5FF]"
                />
              </div>
              <button
                type="submit"
                disabled={searching || isSpinning}
                className="h-11 px-5 rounded-xl bg-white text-[#090B10] font-semibold text-sm hover:bg-slate-200 disabled:opacity-50 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {searching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                Search Cards
              </button>
            </div>
            {searchNotice && (
              <p className="text-xs text-amber-300">{searchNotice}</p>
            )}
          </form>

          {/* Default Chase Card Quick Launch (Buzzwole) */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="shrink-0">
                <ChaseCardVisual card={SWOLEZWOLE_PARODY_CARD} size="sm" shimmer={false} />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-mono-tabular text-[#FF3366]">Default Chase Card</div>
                <div className="text-sm font-display font-bold text-white truncate">
                  {SWOLEZWOLE_PARODY_CARD.name} (999 HP)
                </div>
                <div className="text-xs text-slate-400 truncate">
                  Ability: Wallet Drain · Ready to shuffle into 60 packs
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={isSpinning}
              onClick={() => onSelectCard(SWOLEZWOLE_PARODY_CARD)}
              className="h-10 px-4 rounded-xl bg-[#FF3366] hover:bg-[#ff4775] text-white font-display font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Start with Buzzwole
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Column: Blur Sotong Roulette */}
        <div className="lg:col-span-5 bg-[#111520] border border-white/10 rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-1.5">
            <h2 className="font-display font-bold text-xl text-white">
              IDK Pokémon? Spin the Roulette
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Total blur sotong about Pokémon? Let fate pick an iconic grail or meme card in 2 seconds.
            </p>
          </div>

          <div className="flex items-center gap-5 py-2">
            <div className="w-28 shrink-0">
              <ChaseCardVisual card={rouletteCard} size="md" shimmer={isSpinning} />
            </div>

            <div className="min-w-0 space-y-1.5">
              <div className="text-xs font-mono-tabular text-[#00E5FF]">
                {isSpinning ? 'SPINNING POOL...' : 'DEFAULT / PREVIEW'}
              </div>
              <div className="font-display font-bold text-lg text-white truncate">
                {rouletteCard.name}
              </div>
              <div className="text-xs text-slate-400 truncate">{rouletteCard.setName}</div>
              <div className="font-mono-tabular text-sm font-bold text-[#F5B700] pt-1">
                Est. ${rouletteCard.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={triggerBlurSotongRoulette}
            disabled={isSpinning}
            className="w-full h-12 px-5 rounded-xl bg-[#F5B700] text-[#090B10] font-display font-extrabold text-sm sm:text-base hover:bg-[#ffc61a] disabled:opacity-70 transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
          >
            <Dices className={`w-5 h-5 ${isSpinning ? 'animate-spin' : ''}`} />
            {isSpinning ? 'Spinning Blur Sotong Roulette...' : 'IDK Pokémon (Blur Sotong Roulette)'}
          </button>
        </div>
      </div>

      {/* Card Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-slate-300">
            <span className="font-display font-bold text-white text-lg">
              {searchSource === 'api' ? 'Pokémon TCG API Results' : 'Popular Singapore Grails & Memes'}
            </span>
            <span aria-hidden="true" className="text-slate-600">·</span>
            <span className="text-xs text-slate-400 font-mono-tabular">
              {results.length} cards ready
            </span>
          </div>
          {searchSource === 'api' && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setResults(FALLBACK_CHASE_CARDS);
                setSearchSource('local');
                setSearchNotice(null);
              }}
              className="text-xs font-medium text-[#00E5FF] hover:underline whitespace-nowrap cursor-pointer"
            >
              Reset to Local Grails
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((card) => {
            const isDefaultBuzzwole = card.id === SWOLEZWOLE_PARODY_CARD.id;
            return (
              <button
                key={card.id}
                type="button"
                disabled={isSpinning}
                onClick={() => onSelectCard(card)}
                className={`group text-left bg-[#111520] border rounded-2xl p-3 flex flex-col gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700] cursor-pointer ${
                  isDefaultBuzzwole
                    ? 'border-[#FF3366]/60 hover:border-[#F5B700]'
                    : 'border-white/10 hover:border-[#F5B700]/75'
                }`}
              >
                <ChaseCardVisual card={card} size="md" shimmer={false} />
                <div className="space-y-1 min-w-0">
                  <div className="font-display font-bold text-sm text-white truncate group-hover:text-[#F5B700] transition-colors">
                    {card.name}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {isDefaultBuzzwole ? 'Default Chase · 999 HP' : card.setName}
                  </div>
                  <div className="pt-1 flex items-center justify-between font-mono-tabular text-xs">
                    <span className="text-[#F5B700] font-semibold">
                      ${card.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </span>
                    <span className="text-slate-400 group-hover:text-white inline-flex items-center gap-0.5">
                      <Zap className="w-3 h-3" /> Lock
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
