import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Skull } from 'lucide-react';
import { OripaPack } from '../types/game';
import { BulkCardVisual, FloorTrollCardVisual } from './CardVisual';

interface PackRevealModalProps {
  pack: OripaPack;
  onClose: () => void;
}

export function PackRevealModal({ pack, onClose }: PackRevealModalProps) {
  const isFloorTroll = pack.tier === 'FLOOR_TROLL';
  const [fakeoutTeasing, setFakeoutTeasing] = useState(isFloorTroll);

  useEffect(() => {
    setFakeoutTeasing(isFloorTroll);
    if (isFloorTroll) {
      const t = window.setTimeout(() => {
        setFakeoutTeasing(false);
      }, 880);
      return () => window.clearTimeout(t);
    }
  }, [pack.packNumber, isFloorTroll]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') && !fakeoutTeasing) {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [fakeoutTeasing, onClose]);

  const packCode = `#${String(pack.packNumber).padStart(2, '0')}`;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/82 backdrop-blur-sm ${
        isFloorTroll ? 'animate-toh-shake' : ''
      }`}
      onClick={() => {
        if (!fakeoutTeasing) onClose();
      }}
    >
      {/* Full-screen Rainbow Light Leaks for Floor Troll Fake-Out */}
      {isFloorTroll && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-40 rainbow-light-leak"
        />
      )}

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        className="relative z-50 w-full max-w-md bg-[#111520] border border-white/15 rounded-2xl p-6 text-center shadow-2xl flex flex-col items-center gap-5"
      >
        {fakeoutTeasing ? (
          <div className="py-16 space-y-4">
            <div className="font-mono-tabular text-xs font-bold tracking-widest text-[#F5B700]">
              PACK {packCode} · RAINBOW FOIL DETECTED
            </div>
            <div className="font-display font-extrabold text-3xl sm:text-4xl text-white">
              HOLD ON... SECRET HIT?!
            </div>
            <p className="text-sm text-cyan-300 font-medium">
              Wait a second bro, got rainbow edge...
            </p>
          </div>
        ) : isFloorTroll && pack.floorCard ? (
          <>
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 font-mono-tabular text-xs font-bold text-[#FF3366]">
                <Skull className="w-4 h-4" />
                PACK {packCode} · FAKE-OUT FLOOR TROLL
              </div>
              <h3 className="font-display font-extrabold text-2xl text-white">
                WAH LAU EH — KENNA BAITED!
              </h3>
            </div>

            <motion.div
              initial={{ rotateY: 90, scale: 0.9 }}
              animate={{ rotateY: 0, scale: 1 }}
              transition={{ duration: 0.3 }}
            >
              <FloorTrollCardVisual key={pack.floorCard.id} card={pack.floorCard} />
            </motion.div>

            <p className="text-sm text-slate-300 max-w-xs leading-relaxed">
              {pack.floorCard.roastLine}
            </p>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-[#FF3366] text-white font-display font-bold text-sm hover:bg-[#ff4775] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Accept the Pain &amp; Keep Ripping
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        ) : pack.bulkCard ? (
          <>
            <div className="space-y-1">
              <div className="font-mono-tabular text-xs text-slate-400">
                PACK {packCode} · PAID S${pack.paidPrice ?? 35}.00
              </div>
              <h3 className="font-display font-bold text-xl text-white">
                Another Bulk Dud...
              </h3>
            </div>

            <motion.div
              initial={{ y: 14, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.16 }}
            >
              <BulkCardVisual key={pack.bulkCard.id} card={pack.bulkCard} />
            </motion.div>

            <button
              type="button"
              onClick={onClose}
              className="w-full h-11 rounded-xl bg-white text-[#090B10] font-semibold text-sm hover:bg-slate-200 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              Next Pack
              <ArrowRight className="w-4 h-4" />
            </button>
          </>
        ) : null}
      </motion.div>
    </div>
  );
}
