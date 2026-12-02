import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Volume2, VolumeX, X } from 'lucide-react';
import { ChaseCardVisual } from './components/CardVisual';
import { ChaseSetup } from './components/ChaseSetup';
import { DramaticStage } from './components/DramaticStage';
import { OripaBoard } from './components/OripaBoard';
import { PackRevealModal } from './components/PackRevealModal';
import { VictoryModal } from './components/VictoryModal';
import { WallOfShame } from './components/WallOfShame';
import {
  buildSixtyPackPool,
  COPIUM_EXCUSES,
  SWOLEZWOLE_PARODY_CARD,
} from './data/cards';
import { soundEngine } from './lib/sound';
import {
  ChaseCard,
  GamePhase,
  LeaderboardEntry,
  OripaPack,
  RunStats,
  ViewMode,
} from './types/game';

interface ToastItem {
  id: number;
  text: string;
  tone: 'copium' | 'hot' | 'info';
}

export default function App() {

  // Game state machine
  const [phase, setPhase] = useState<GamePhase>('SETUP');

  const [originalCard, setOriginalCard] = useState<ChaseCard | null>(null);
  const [targetCard, setTargetCard] = useState<ChaseCard | null>(SWOLEZWOLE_PARODY_CARD);
  const [wasHijacked, setWasHijacked] = useState(false);

  // 60-pack board state
  const [packs, setPacks] = useState<OripaPack[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [quickRip, setQuickRip] = useState(false);
  const [activeRevealPack, setActiveRevealPack] = useState<OripaPack | null>(null);
  const [winningPackNumber, setWinningPackNumber] = useState<number | null>(null);
  const [showVictoryModal, setShowVictoryModal] = useState(false);
  const [lastQuickPull, setLastQuickPull] = useState<{
    packNumber: number;
    label: string;
    value: number;
  } | null>(null);

  // Audio mute state
  const [muted, setMuted] = useState(false);

  // Leaderboard state
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);

  // Toasts
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastCounterRef = useRef(1);
  const copiumIndexRef = useRef(0);
  const topZRef = useRef(65);
  const hijackTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((text: string, tone: ToastItem['tone'] = 'info') => {
    const id = toastCounterRef.current++;
    setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    setLeaderboardError(null);
    try {
      const res = await fetch('/api/leaderboard');
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'Could not load Wall of Toh');
      }
      setLeaderboard(Array.isArray(data.entries) ? data.entries : []);
    } catch (err: any) {
      setLeaderboardError(err?.message || 'Unable to load the Wall of Toh right now.');
    } finally {
      setLeaderboardLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    return () => {
      if (hijackTimerRef.current) window.clearTimeout(hijackTimerRef.current);
    };
  }, []);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    soundEngine.setMuted(next);
  };

  // Compute live wallet bleed stats from opened packs
  const stats: RunStats = useMemo(() => {
    const openedPacks = packs
      .filter((p) => p.opened)
      .sort((a, b) => (a.openedOrder ?? 0) - (b.openedOrder ?? 0));

    let moneySpent = 0;
    let pullValue = 0;
    let floorTrollsHit = 0;
    let currentStreak = 0;
    let worstDryStreak = 0;

    for (const p of openedPacks) {
      moneySpent += p.paidPrice ?? 35;
      if (p.tier === 'CHASE' && p.chaseCard) {
        pullValue += p.chaseCard.marketValue;
        currentStreak = 0;
      } else if (p.tier === 'FLOOR_TROLL' && p.floorCard) {
        pullValue += p.floorCard.value;
        floorTrollsHit += 1;
        currentStreak += 1;
        worstDryStreak = Math.max(worstDryStreak, currentStreak);
      } else if (p.bulkCard) {
        pullValue += p.bulkCard.value;
        currentStreak += 1;
        worstDryStreak = Math.max(worstDryStreak, currentStreak);
      }
    }

    const roiPercent =
      moneySpent > 0 ? ((pullValue - moneySpent) / moneySpent) * 100 : 0;

    return {
      packsOpened: openedPacks.length,
      moneySpent,
      pullValue,
      roiPercent,
      floorTrollsHit,
      worstDryStreak,
      hotPoolTriggered: openedPacks.length >= 46 || (openedPacks.length === 45 && phase === 'PLAYING'),
      wasBuzzwoleHijacked: wasHijacked,
      originalCardName: originalCard?.name,
    };
  }, [packs, phase, wasHijacked, originalCard]);

  // Step 1 -> Lock in chase card smoothly without viewport jump or random hijack toggle
  const handleSelectChaseCard = (selected: ChaseCard) => {
    if (hijackTimerRef.current) window.clearTimeout(hijackTimerRef.current);
    setOriginalCard(selected);
    setWasHijacked(false);
    setTargetCard(selected);
    setPhase('SPOTLIGHT');
    soundEngine.playLockIn();
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  // Spotlight -> Shuffling into 60 packs
  const handleProceedToShuffle = () => {
    if (!targetCard) return;
    const generated = buildSixtyPackPool(targetCard);
    setPacks(generated);
    topZRef.current = 65;
    setWinningPackNumber(null);
    setShowVictoryModal(false);
    setActiveRevealPack(null);
    setLastQuickPull(null);
    setPhase('SHUFFLING');
    soundEngine.playShuffle();
  };

  const handleShuffleComplete = useCallback(() => {
    setPhase('PLAYING');
  }, []);

  // Open a sealed pack
  const handleOpenPack = (packNumber: number) => {
    if (phase !== 'PLAYING' || activeRevealPack) return;

    const targetIdx = packs.findIndex((p) => p.packNumber === packNumber);
    if (targetIdx === -1 || packs[targetIdx].opened) return;

    const alreadyOpenedCount = packs.filter((p) => p.opened).length;
    const paidPrice = alreadyOpenedCount >= 45 ? 68 : 35;
    const nextOpenedCount = alreadyOpenedCount + 1;

    const updatedPack: OripaPack = {
      ...packs[targetIdx],
      opened: true,
      openedOrder: nextOpenedCount,
      paidPrice,
    };

    const nextPacks = [...packs];
    nextPacks[targetIdx] = updatedPack;
    setPacks(nextPacks);

    soundEngine.playPackRip();

    if (updatedPack.tier === 'CHASE') {
      setWinningPackNumber(packNumber);
      setPhase('VICTORY');
      setShowVictoryModal(true);
      soundEngine.playJackpotWin();
      return;
    }

    // Trigger Hot Pool alert right when pack #45 is opened without finding the chase
    if (nextOpenedCount === 45) {
      window.setTimeout(() => {
        soundEngine.playHotPoolSiren();
        pushToast('🔥 HOT POOL! ODDS BOOSTED! Remaining 15 packs surged to $68 each!', 'hot');
      }, 260);
    }

    if (updatedPack.tier === 'FLOOR_TROLL') {
      soundEngine.playAirhorn();
      setActiveRevealPack(updatedPack);
      return;
    }

    // Common bulk dud
    soundEngine.playSadTrombone();
    if (quickRip) {
      setLastQuickPull({
        packNumber,
        label: updatedPack.bulkCard?.name || 'Common Bulk Dud',
        value: updatedPack.bulkCard?.value ?? 0.02,
      });
    } else {
      setActiveRevealPack(updatedPack);
    }
  };

  const handleBringToFront = (packNumber: number) => {
    topZRef.current += 1;
    const nextZ = topZRef.current;
    setPacks((prev) =>
      prev.map((p) =>
        p.packNumber === packNumber ? { ...p, pileZ: nextZ } : p
      )
    );
  };

  const handleRescatterPile = () => {
    soundEngine.playShuffle();
    setPacks((prev) =>
      prev.map((p, idx) =>
        p.opened
          ? p
          : {
              ...p,
              pileX: Math.round((Math.random() * 72 - 36) * 10) / 10,
              pileY: Math.round((Math.random() * 62 - 31) * 10) / 10,
              pileRotate: Math.round((Math.random() * 58 - 29) * 10) / 10,
              pileZ: idx + 1,
            }
      )
    );
  };

  const handleHuffCopium = () => {
    const excuse = COPIUM_EXCUSES[copiumIndexRef.current % COPIUM_EXCUSES.length];
    copiumIndexRef.current += 1;
    soundEngine.playCopiumHuff();
    pushToast(`Copium Inhaled: "${excuse}"`, 'copium');
  };

  const handleResetGame = () => {
    if (hijackTimerRef.current) window.clearTimeout(hijackTimerRef.current);
    setPhase('SETUP');
    setTargetCard(null);
    setOriginalCard(null);
    setWasHijacked(false);
    setPacks([]);
    setActiveRevealPack(null);
    setWinningPackNumber(null);
    setShowVictoryModal(false);
    setLastQuickPull(null);
  };

  const handleScoreSubmitted = (newEntry: LeaderboardEntry) => {
    setLeaderboard((prev) => {
      const merged = [newEntry, ...prev];
      merged.sort((a, b) => {
        if (b.packs_opened !== a.packs_opened) return b.packs_opened - a.packs_opened;
        return Number(b.money_wasted) - Number(a.money_wasted);
      });
      return merged.slice(0, 50);
    });
  };

  const showPinnedChase =
    targetCard && (phase === 'PLAYING' || phase === 'VICTORY');

  return (
    <div className="min-h-screen flex flex-col bg-[#090B10] text-[#F1F5F9]">
      {/* Sticky Top Header (Clean 3-Zone Contract) */}
      <header className="sticky top-0 z-40 bg-[#090B10]/92 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => {
              if (phase === 'SPOTLIGHT') {
                handleResetGame();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              } else {
                setShowLeaderboardModal(false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="font-display font-extrabold text-xl tracking-tight text-white hover:text-[#F5B700] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            TohGG
          </button>

          {/* Zone 2: Pinned Chase Preview (during play) OR Clean Nav Links */}
          {showPinnedChase ? (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="hidden sm:block shrink-0 scale-75 origin-left -my-3">
                <ChaseCardVisual card={targetCard} size="sm" shimmer={false} />
              </div>
              <div className="text-xs sm:text-sm font-medium truncate">
                <span className="text-slate-400">Hunting: </span>
                <span className="font-display font-bold text-white">{targetCard.name}</span>
                <span className="mx-1.5 text-slate-600">—</span>
                {phase === 'VICTORY' ? (
                  <button
                    type="button"
                    onClick={() => setShowVictoryModal(true)}
                    className="font-mono-tabular font-bold text-emerald-400 hover:underline cursor-pointer"
                  >
                    PULLED ✅ (View Receipt)
                  </button>
                ) : (
                  <span className="font-mono-tabular font-bold text-[#FF3366]">
                    STILL MISSING ❌
                  </span>
                )}
              </div>
            </div>
          ) : (
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
              <a
                href="#play-area"
                className="hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Oripa Table
              </a>
              <button
                type="button"
                onClick={() => setShowLeaderboardModal(true)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Wall of Toh
              </button>
            </nav>
          )}

          {/* Zone 3: Primary Controls (Wall of Toh quick button + Sound Toggle) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowLeaderboardModal(true)}
              className="md:hidden h-9 px-2.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Wall of Toh
            </button>

            {showPinnedChase && (
              <button
                type="button"
                onClick={() => setShowLeaderboardModal(true)}
                className="hidden md:inline-flex h-9 px-3 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 items-center whitespace-nowrap shrink-0 cursor-pointer"
              >
                Wall of Toh
              </button>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={muted ? 'Unmute SFX' : 'Mute SFX'}
              className="w-9 h-9 rounded-lg bg-[#111520] border border-white/10 hover:border-white/25 text-slate-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-[#00E5FF]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="play-area" className="flex-1">
        {phase === 'SETUP' && (
          <ChaseSetup onSelectCard={handleSelectChaseCard} />
        )}

        {(phase === 'TROLL_HIJACK' ||
          phase === 'SPOTLIGHT' ||
          phase === 'SHUFFLING') &&
          targetCard && (
            <DramaticStage
              phase={phase}
              originalCard={originalCard}
              targetCard={targetCard}
              wasHijacked={wasHijacked}
              onBackToSetup={handleResetGame}
              onProceedToShuffle={handleProceedToShuffle}
              onShuffleComplete={handleShuffleComplete}
            />
          )}

        {(phase === 'PLAYING' || phase === 'VICTORY') && targetCard && (
          <OripaBoard
            packs={packs}
            stats={stats}
            viewMode={viewMode}
            setViewMode={setViewMode}
            quickRip={quickRip}
            setQuickRip={setQuickRip}
            onOpenPack={handleOpenPack}
            onBringToFront={handleBringToFront}
            onRescatterPile={handleRescatterPile}
            onHuffCopium={handleHuffCopium}
            onResetRun={handleResetGame}
            lastQuickPull={lastQuickPull}
          />
        )}

        {/* Public Wall of Shame below the game */}
        <WallOfShame
          entries={leaderboard}
          loading={leaderboardLoading}
          error={leaderboardError}
          onRefresh={fetchLeaderboard}
        />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-white/8 py-6 px-4 sm:px-6 text-center text-xs text-slate-500">
        TohGG · Singapore&apos;s #1 Pokémon TCG Pain Simulator · 100% Fake Money, 100% Real Emotional Damage.
      </footer>

      {/* Pack Reveal Modal (Bulk Duds & Fake-Out Floor Trolls) */}
      {activeRevealPack && (
        <PackRevealModal
          pack={activeRevealPack}
          onClose={() => setActiveRevealPack(null)}
        />
      )}

      {/* Victory Modal (Winning Chase Card + Receipt + VIP Hall of Shame) */}
      {showVictoryModal && targetCard && winningPackNumber !== null && (
        <VictoryModal
          targetCard={targetCard}
          winningPackNumber={winningPackNumber}
          stats={stats}
          onPlayAgain={handleResetGame}
          onDismiss={() => setShowVictoryModal(false)}
          onScoreSubmitted={handleScoreSubmitted}
          onNotify={(msg) => pushToast(msg, 'info')}
        />
      )}

      {/* Top-Nav Wall of Shame Modal */}
      <AnimatePresence>
        {showLeaderboardModal && (
          <div
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm p-4 sm:p-6 overflow-y-auto flex items-start justify-center"
            onClick={() => setShowLeaderboardModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl bg-[#0D1018] border border-white/15 rounded-2xl p-5 sm:p-7 my-8 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setShowLeaderboardModal(false)}
                aria-label="Close Wall of Toh modal"
                className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <WallOfShame
                entries={leaderboard}
                loading={leaderboardLoading}
                error={leaderboardError}
                onRefresh={fetchLeaderboard}
                compact
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Copium & Action Toast Stack */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.16 }}
              className={`pointer-events-auto rounded-xl border px-4 py-3 text-xs sm:text-sm font-medium shadow-2xl ${
                toast.tone === 'hot'
                  ? 'bg-[#450A19] border-[#FF3366] text-white'
                  : toast.tone === 'copium'
                    ? 'bg-[#171C2B] border-[#F5B700]/60 text-amber-100'
                    : 'bg-[#111520] border-white/15 text-slate-100'
              }`}
            >
              {toast.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
