import React, { useEffect, useRef, useState } from 'react';
import { Flame, Grid2X2, Layers, RefreshCw, RotateCcw, Sparkles, Wind, Zap } from 'lucide-react';
import { PLAYMAT_BG_URL } from '../data/cards';
import { OripaPack, RunStats, ViewMode } from '../types/game';
import { BoosterPack } from './BoosterPack';

interface OripaBoardProps {
  packs: OripaPack[];
  stats: RunStats;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  quickRip: boolean;
  setQuickRip: (v: boolean) => void;
  onOpenPack: (packNumber: number) => void;
  onBringToFront: (packNumber: number) => void;
  onRescatterPile: () => void;
  onHuffCopium: () => void;
  onResetRun: () => void;
  lastQuickPull: { packNumber: number; label: string; value: number } | null;
}

export function OripaBoard({
  packs,
  stats,
  viewMode,
  setViewMode,
  quickRip,
  setQuickRip,
  onOpenPack,
  onBringToFront,
  onRescatterPile,
  onHuffCopium,
  onResetRun,
  lastQuickPull,
}: OripaBoardProps) {
  const pileBoundsRef = useRef<HTMLDivElement | null>(null);
  const fullStatsRef = useRef<HTMLDivElement | null>(null);
  const [showCompactBar, setShowCompactBar] = useState(false);

  const packsLeft = 60 - stats.packsOpened;
  const isHotPool = stats.packsOpened >= 45;
  const currentPackPrice = isHotPool ? 68 : 35;

  useEffect(() => {
    const el = fullStatsRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowCompactBar(!entry.isIntersecting);
      },
      {
        rootMargin: '-56px 0px 0px 0px',
        threshold: 0.05,
      }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const roiDisplay =
    stats.packsOpened === 0
      ? '0.0%'
      : `${stats.roiPercent > 0 ? '+' : ''}${stats.roiPercent.toFixed(1)}%`;

  const roiColorClass =
    stats.packsOpened === 0
      ? 'text-slate-400'
      : stats.roiPercent >= 0
        ? 'text-emerald-400'
        : 'text-[#FF3366]';

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-12 space-y-5">
      {/* Compact floating stats strip — transitions in smoothly when scrolled past full stats */}
      <div
        aria-hidden={!showCompactBar}
        className={`fixed top-14 inset-x-0 z-30 border-b border-white/10 bg-[#0D1018]/95 backdrop-blur-md transition-all duration-200 ease-out ${
          showCompactBar
            ? 'opacity-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 -translate-y-2 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-10 flex items-center justify-between gap-3 sm:gap-6 text-xs font-mono-tabular overflow-x-auto">
          <div className="flex items-center gap-3 sm:gap-5 whitespace-nowrap shrink-0">
            <span className="text-slate-400">
              Packs <strong className="text-white">{packsLeft}/60</strong>
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-400">
              Spent{' '}
              <strong className="text-[#FF3366]">
                S${stats.moneySpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-400">
              Pulls{' '}
              <strong className="text-slate-100">
                S${stats.pullValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-700">·</span>
            <span className="text-slate-400">
              ROI <strong className={roiColorClass}>{roiDisplay}</strong>
            </span>
          </div>

          <div className="flex items-center gap-3 whitespace-nowrap shrink-0">
            <span className={isHotPool ? 'text-[#F5B700] font-bold' : 'text-slate-300'}>
              {isHotPool ? 'HOT POOL · S$68/pk' : 'S$35/pk'}
            </span>
          </div>
        </div>
      </div>

      {/* Non-sticky Full Wallet Bleed Stats Card */}
      <div
        ref={fullStatsRef}
        className="bg-[#111520] border border-white/10 rounded-2xl p-4 sm:p-5"
      >
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div className="space-y-0.5">
            <div className="text-xs text-slate-400">Packs Left</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-white">
              {packsLeft}
              <span className="text-base text-slate-500 font-medium">/60</span>
            </div>
            <div className="text-[11px] font-mono-tabular text-slate-400">
              Current price:{' '}
              <span className={isHotPool ? 'text-[#FF3366] font-bold' : 'text-slate-200'}>
                S${currentPackPrice}/pack
              </span>
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-slate-400">Fake Money Spent</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-[#FF3366]">
              S${stats.moneySpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-400">
              {stats.packsOpened === 0
                ? 'Wallet intact (for now)'
                : `${stats.packsOpened} pack${stats.packsOpened === 1 ? '' : 's'} ripped`}
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-slate-400">Pull Value</div>
            <div className="font-mono-tabular text-2xl sm:text-3xl font-bold text-slate-100">
              S${stats.pullValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="text-[11px] text-slate-400">
              Floor baits hit: <span className="font-mono-tabular text-slate-200">{stats.floorTrollsHit}/4</span>
            </div>
          </div>

          <div className="space-y-0.5">
            <div className="text-xs text-slate-400">Live ROI</div>
            <div className={`font-mono-tabular text-2xl sm:text-3xl font-bold ${roiColorClass}`}>
              {roiDisplay}
            </div>
            <div className="text-[11px] text-slate-400">
              {stats.packsOpened === 0
                ? 'Pick any pack below'
                : stats.roiPercent < -90
                  ? 'Financial advisor crying'
                  : 'Still bleeding'}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Surge Pricing Banner ("Hot Pool") */}
      {isHotPool && (
        <div
          role="alert"
          className="rounded-2xl border border-[#FF3366]/70 bg-gradient-to-r from-[#450A19] via-[#2B0A16] to-[#451A03] px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-[0_0_30px_rgba(255,51,102,0.28)]"
        >
          <div className="flex items-center gap-3">
            <Flame className="w-6 h-6 text-[#F5B700] shrink-0" />
            <div>
              <div className="font-display font-extrabold text-base sm:text-lg text-white tracking-tight">
                HOT POOL! ODDS BOOSTED!
              </div>
              <p className="text-xs sm:text-sm text-rose-100/90">
                45 packs cleared and the chase is STILL inside. Remaining packs surged from S$35 to{' '}
                <span className="font-mono-tabular font-bold text-[#F5B700]">S$68.00 each</span>. Sunk cost fallacy activated!
              </p>
            </div>
          </div>
          <div className="font-mono-tabular text-xs font-bold text-[#F5B700] whitespace-nowrap shrink-0">
            1 IN {Math.max(1, packsLeft)} ODDS
          </div>
        </div>
      )}

      {/* Workspace Toolbar: View Switcher + Copium + Quick Rip + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Segmented View Mode Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#111520] border border-white/10">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#00E5FF] text-[#090B10]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Grid2X2 className="w-4 h-4" />
            Live-Break Grid (#01–#60)
          </button>
          <button
            type="button"
            onClick={() => setViewMode('pile')}
            className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'pile'
                ? 'bg-[#00E5FF] text-[#090B10]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Layers className="w-4 h-4" />
            Chaotic Messy Pile
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onHuffCopium}
            className="h-10 px-4 rounded-xl bg-[#171C2B] border border-[#F5B700]/40 hover:border-[#F5B700] text-[#F5B700] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wind className="w-4 h-4" />
            Huff Copium
          </button>

          <button
            type="button"
            onClick={() => setQuickRip(!quickRip)}
            aria-pressed={quickRip}
            className={`h-10 px-3.5 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              quickRip
                ? 'bg-[#F5B700]/15 border-[#F5B700]/60 text-[#F5B700]'
                : 'bg-[#111520] border-white/10 text-slate-300 hover:text-white'
            }`}
            title="Skip modal on common bulk duds; Floor Trolls and Chase Card still trigger full reveals"
          >
            <Zap className="w-3.5 h-3.5" />
            Fast Rip Duds: {quickRip ? 'ON' : 'OFF'}
          </button>

          {viewMode === 'pile' && (
            <button
              type="button"
              onClick={onRescatterPile}
              className="h-10 px-3.5 rounded-xl bg-[#111520] border border-white/10 hover:border-white/25 text-slate-200 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Re-scatter Pile
            </button>
          )}

          <button
            type="button"
            onClick={onResetRun}
            className="h-10 px-3.5 rounded-xl bg-[#111520] border border-white/10 hover:border-rose-400/50 text-slate-300 hover:text-rose-300 text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Target
          </button>
        </div>
      </div>

      {/* Quick Rip inline status feedback */}
      {lastQuickPull && quickRip && (
        <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-[#111520] border border-white/10 text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-slate-300 truncate">
            <Sparkles className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="font-mono-tabular text-slate-400">
              Pack #{String(lastQuickPull.packNumber).padStart(2, '0')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="text-white font-medium truncate">{lastQuickPull.label}</span>
          </div>
          <span className="font-mono-tabular text-rose-400 font-semibold shrink-0 pl-3">
            +S${lastQuickPull.value.toFixed(2)} value
          </span>
        </div>
      )}

      {/* Playmat Arena */}
      <div className="relative rounded-2xl border border-white/10 overflow-hidden bg-[#0D1018]">
        {/* Textured Playmat Backdrop */}
        <img
          src={PLAYMAT_BG_URL}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-22"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090B10]/85 via-[#090B10]/70 to-[#090B10]/90"
        />

        {viewMode === 'grid' ? (
          <div className="relative z-10 p-4 sm:p-6">
            <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-10 gap-2.5 sm:gap-3">
              {packs.map((pack) => (
                <BoosterPack
                  key={pack.packNumber}
                  pack={pack}
                  isHotPool={isHotPool}
                  mode="grid"
                  onOpen={onOpenPack}
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="relative z-10 p-4 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
              <span>
                Drag top packs aside to dig underneath · Quick tap or click any pack to rip it open.
              </span>
              <span className="font-mono-tabular text-slate-400">
                {packsLeft} sealed packs on table
              </span>
            </div>

            <div
              ref={pileBoundsRef}
              className="relative w-full h-[520px] sm:h-[600px] rounded-xl border border-white/10 bg-[#090B10]/65 overflow-hidden"
            >
              {packs.map((pack) => (
                <BoosterPack
                  key={pack.packNumber}
                  pack={pack}
                  isHotPool={isHotPool}
                  mode="pile"
                  onOpen={onOpenPack}
                  onBringToFront={onBringToFront}
                  dragConstraintsRef={pileBoundsRef}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
