import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, Shuffle, ShieldAlert } from 'lucide-react';
import { ChaseCard, GamePhase } from '../types/game';
import { ChaseCardVisual, SwoleZwoleParodyCard } from './CardVisual';

interface DramaticStageProps {
  phase: Extract<GamePhase, 'TROLL_HIJACK' | 'SPOTLIGHT' | 'SHUFFLING'>;
  originalCard: ChaseCard | null;
  targetCard: ChaseCard;
  wasHijacked: boolean;
  onBackToSetup: () => void;
  onProceedToShuffle: () => void;
  onShuffleComplete: () => void;
}

export function DramaticStage({
  phase,
  originalCard,
  targetCard,
  wasHijacked,
  onBackToSetup,
  onProceedToShuffle,
  onShuffleComplete,
}: DramaticStageProps) {
  const [hijackKicked, setHijackKicked] = useState(false);

  useEffect(() => {
    if (phase === 'TROLL_HIJACK') {
      setHijackKicked(false);
      const kickTimer = window.setTimeout(() => setHijackKicked(true), 420);
      return () => window.clearTimeout(kickTimer);
    }
  }, [phase]);

  useEffect(() => {
    if (phase === 'SHUFFLING') {
      const doneTimer = window.setTimeout(() => {
        onShuffleComplete();
      }, 1550);
      return () => window.clearTimeout(doneTimer);
    }
  }, [phase, onShuffleComplete]);

  useEffect(() => {
    if (phase !== 'SPOTLIGHT') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onBackToSetup();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, onBackToSetup]);

  if (phase === 'TROLL_HIJACK') {
    return (
      <section className="max-w-4xl mx-auto px-4 py-14 min-h-[72vh] flex flex-col items-center justify-center text-center overflow-hidden">
        <div className="mb-6 space-y-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono-tabular font-bold text-[#FF3366] tracking-wider">
            <ShieldAlert className="w-4 h-4" />
            BUZZWOLE HIJACK
          </div>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white [text-wrap:balance]">
            WAH LAU EH! SWOLE-ZWOLE GX HIJACKED YOUR POOL!
          </h2>
          <p className="text-slate-300 text-sm sm:text-base max-w-xl mx-auto">
            Your precious <span className="text-[#F5B700] font-semibold">{originalCard?.name}</span> just got roundhouse-kicked out of the room.
          </p>
        </div>

        <div className="relative w-full max-w-md h-[420px] flex items-center justify-center overflow-hidden">
          {originalCard && (
            <motion.div
              initial={{ x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }}
              animate={
                hijackKicked
                  ? { x: 260, y: -90, rotate: 32, scale: 0.6, opacity: 0 }
                  : { x: 0, y: 0, rotate: 0, scale: 1, opacity: 1 }
              }
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="absolute"
            >
              <ChaseCardVisual card={originalCard} size="lg" />
            </motion.div>
          )}

          <AnimatePresence>
            {hijackKicked && (
              <motion.div
                initial={{ x: -240, rotate: -14, scale: 1.1, opacity: 0 }}
                animate={{ x: 0, rotate: 0, scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-20"
              >
                <SwoleZwoleParodyCard size="lg" shimmer />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>
    );
  }

  if (phase === 'SPOTLIGHT') {
    return (
      <section className="max-w-4xl mx-auto px-4 py-12 min-h-[72vh] flex flex-col items-center justify-center text-center overflow-hidden">
        <div className="space-y-2 mb-7">
          <p className="font-mono-tabular text-xs font-bold tracking-widest text-[#F5B700]">
            {wasHijacked ? 'HIJACKED TARGET LOCKED — NO REFUNDS' : 'TARGET LOCKED — FIND THIS!'}
          </p>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl text-white [text-wrap:balance]">
            {targetCard.name}
          </h2>
          <div className="flex items-center justify-center gap-2 text-sm text-slate-300 font-mono-tabular">
            <span>{targetCard.setName}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#F5B700] font-bold">
              Est. Value ${targetCard.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Golden Spotlight Aura */}
        <div className="relative mb-9">
          <div
            aria-hidden="true"
            className="absolute -inset-8 rounded-full blur-3xl opacity-45 pointer-events-none"
            style={{
              background: wasHijacked
                ? 'radial-gradient(circle, rgba(255,51,102,0.75) 0%, rgba(245,183,0,0.35) 50%, transparent 72%)'
                : 'radial-gradient(circle, rgba(245,183,0,0.75) 0%, rgba(0,229,255,0.22) 55%, transparent 74%)',
            }}
          />
          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10"
          >
            <ChaseCardVisual card={targetCard} size="lg" shimmer />
          </motion.div>
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onBackToSetup}
              className="h-12 px-5 rounded-xl bg-[#111520] border border-white/15 hover:border-white/35 text-slate-200 hover:text-white font-display font-bold text-sm sm:text-base transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <button
              type="button"
              onClick={onProceedToShuffle}
              className="h-12 px-7 rounded-xl bg-[#F5B700] text-[#090B10] font-display font-extrabold text-sm sm:text-base hover:bg-[#ffc61a] transition-colors inline-flex items-center gap-2.5 shadow-[0_0_32px_rgba(245,183,0,0.35)] whitespace-nowrap cursor-pointer"
            >
              <Shuffle className="w-5 h-5" />
              Seal &amp; Shuffle Into 60 Packs
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-slate-400">
            1x Chase Card · 4x Fake-Out Floor Trolls · 55x Common Bulk Duds · S$35/pack (S$68 in Hot Pool)
          </p>
        </div>
      </section>
    );
  }

  // SHUFFLING phase
  return (
    <section className="max-w-4xl mx-auto px-4 py-14 min-h-[72vh] flex flex-col items-center justify-center text-center overflow-hidden">
      <div className="relative h-72 w-full max-w-lg flex items-center justify-center mb-6 overflow-hidden">
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const offset = (idx - 3) * 34;
          return (
            <motion.div
              key={idx}
              initial={{ x: 0, rotate: 0, scale: 0.9, opacity: 0 }}
              animate={{
                x: [0, offset * 1.4, -offset * 0.9, offset * 0.5, 0],
                rotate: [0, offset * 0.35, -offset * 0.25, 0],
                opacity: 1,
                scale: 1,
              }}
              transition={{
                duration: 1.35,
                delay: idx * 0.04,
                ease: 'easeInOut',
              }}
              className="absolute w-32 h-44 rounded-xl border border-white/25 bg-gradient-to-b from-[#1B2236] via-[#121626] to-[#1E1B3A] shadow-2xl flex flex-col justify-between overflow-hidden"
            >
              <div className="h-2.5 w-full pack-crimp-top border-b border-white/15" />
              <div className="my-auto text-center">
                <div className="font-display font-extrabold text-sm text-white">TohGG</div>
                <div className="font-mono-tabular text-[10px] text-[#F5B700]">ORIPA 60</div>
              </div>
              <div className="h-2.5 w-full pack-crimp-top border-t border-white/15" />
            </motion.div>
          );
        })}
      </div>

      <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
        Shuffling 60 Sealed Oripa Packs...
      </h2>
      <p className="text-sm text-slate-400 mt-1.5 font-mono-tabular">
        Confirm plus chop unweighed. Good luck to your wallet.
      </p>
    </section>
  );
}
