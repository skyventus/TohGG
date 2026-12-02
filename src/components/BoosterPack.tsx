import React, { useRef } from 'react';
import { motion } from 'motion/react';
import { Flame, Skull, Trophy } from 'lucide-react';
import { OripaPack } from '../types/game';

interface BoosterPackProps {
  pack: OripaPack;
  isHotPool: boolean;
  mode: 'grid' | 'pile';
  onOpen: (packNumber: number) => void;
  onBringToFront?: (packNumber: number) => void;
  dragConstraintsRef?: React.RefObject<HTMLDivElement | null>;
}

const FOIL_THEMES = [
  'from-[#1B2236] via-[#121626] to-[#1E1B3A]',
  'from-[#1E2438] via-[#131827] to-[#152838]',
  'from-[#241E36] via-[#141625] to-[#261B2E]',
  'from-[#1B2735] via-[#121822] to-[#232038]',
];

export function BoosterPack({
  pack,
  isHotPool,
  mode,
  onOpen,
  onBringToFront,
  dragConstraintsRef,
}: BoosterPackProps) {
  const draggedDistanceRef = useRef(0);
  const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

  const packLabel = `#${String(pack.packNumber).padStart(2, '0')}`;
  const priceLabel = isHotPool ? 'S$68' : 'S$35';

  if (pack.opened && mode === 'grid') {
    const isChase = pack.tier === 'CHASE';
    const isFloor = pack.tier === 'FLOOR_TROLL';

    return (
      <div
        className={`relative aspect-[3/4.2] rounded-xl border p-2 flex flex-col items-center justify-center text-center transition-colors select-none ${
          isChase
            ? 'border-[#F5B700]/70 bg-[#F5B700]/10 text-[#F5B700]'
            : isFloor
              ? 'border-[#FF3366]/45 bg-[#FF3366]/8 text-rose-300'
              : 'border-white/8 bg-[#0D1018]/70 text-slate-500'
        }`}
      >
        <span className="font-mono-tabular text-[11px] opacity-75">{packLabel}</span>
        {isChase ? (
          <>
            <Trophy className="w-5 h-5 my-1 text-[#F5B700]" />
            <span className="text-[10px] font-bold leading-tight">HIT!</span>
          </>
        ) : isFloor ? (
          <>
            <Skull className="w-4 h-4 my-1 text-[#FF3366]" />
            <span className="text-[10px] font-semibold leading-tight">BAITED</span>
          </>
        ) : (
          <span className="text-[10px] mt-1 font-medium text-slate-600">DUD</span>
        )}
      </div>
    );
  }

  if (pack.opened && mode === 'pile') {
    return null;
  }

  const wrapperBody = (
    <div
      className={`group relative w-full h-full rounded-xl overflow-hidden border transition-all duration-150 flex flex-col justify-between shadow-lg ${
        isHotPool
          ? 'bg-gradient-to-b from-[#5F1224] via-[#260912] to-[#4A1219] border-[#FF3366]/70 shadow-[0_8px_24px_rgba(255,51,102,0.28)] hover:border-[#F5B700]'
          : `bg-gradient-to-b ${FOIL_THEMES[pack.foilVariant]} border-white/18 hover:border-[#00E5FF]/80 hover:shadow-[0_10px_28px_rgba(0,229,255,0.18)]`
      }`}
    >
      {/* Top crimped foil seam */}
      <div className="h-2.5 w-full pack-crimp-top border-b border-white/15 shrink-0" />

      {/* Center foil graphic */}
      <div className="relative flex-1 px-2 py-2 flex flex-col items-center justify-between">
        <div className="w-full flex items-center justify-between text-[10px] font-mono-tabular">
          <span className="font-bold text-slate-200">{packLabel}</span>
          <span
            className={`font-bold ${
              isHotPool ? 'text-[#F5B700]' : 'text-slate-400 group-hover:text-[#00E5FF]'
            }`}
          >
            {priceLabel}
          </span>
        </div>

        {/* Pure CSS holographic center emblem */}
        <div className="my-auto flex flex-col items-center text-center">
          <div
            className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full border flex items-center justify-center mb-1 transition-transform duration-150 group-hover:scale-110 ${
              isHotPool
                ? 'border-[#F5B700]/70 bg-[#FF3366]/25 text-[#F5B700]'
                : 'border-white/20 bg-white/5 text-slate-200 group-hover:border-[#00E5FF]/60'
            }`}
          >
            {isHotPool ? (
              <Flame className="w-4 h-4" />
            ) : (
              <span className="font-display font-extrabold text-[11px] tracking-tighter">TG</span>
            )}
          </div>
          <span className="font-display font-extrabold text-[10px] sm:text-[11px] tracking-tight text-white">
            TohGG
          </span>
          <span className="text-[9px] text-slate-400 leading-none mt-0.5">
            {isHotPool ? 'HOT POOL' : 'ORIPA'}
          </span>
        </div>

        <div className="w-full text-center">
          <span className="text-[9px] font-mono-tabular text-slate-400 group-hover:text-white transition-colors">
            {mode === 'pile' ? 'TAP / TOSS' : 'RIP PACK'}
          </span>
        </div>
      </div>

      {/* Bottom crimped foil seam */}
      <div className="h-2.5 w-full pack-crimp-top border-t border-white/15 shrink-0" />

      {/* Diagonal foil sheen */}
      <div className="pointer-events-none absolute inset-0 pack-foil-sheen opacity-60 group-hover:opacity-100 transition-opacity" />
    </div>
  );

  if (mode === 'grid') {
    return (
      <motion.button
        type="button"
        whileHover={{ y: -4, scale: 1.03 }}
        whileTap={{ scale: 0.96 }}
        transition={{ duration: 0.14 }}
        onClick={() => onOpen(pack.packNumber)}
        aria-label={`Open pack ${packLabel} for ${priceLabel}`}
        className="aspect-[3/4.2] w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5B700] rounded-xl cursor-pointer"
      >
        {wrapperBody}
      </motion.button>
    );
  }

  // Chaotic Messy Pile draggable pack
  return (
    <motion.div
      drag
      dragConstraints={dragConstraintsRef}
      dragElastic={0.18}
      dragMomentum={true}
      initial={{
        rotate: pack.pileRotate,
        scale: 1,
      }}
      whileHover={{ scale: 1.06 }}
      whileDrag={{ scale: 1.1, cursor: 'grabbing' }}
      onPointerDown={(e) => {
        pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
        draggedDistanceRef.current = 0;
        onBringToFront?.(pack.packNumber);
      }}
      onPointerMove={(e) => {
        if (!pointerDownPosRef.current) return;
        const dx = e.clientX - pointerDownPosRef.current.x;
        const dy = e.clientY - pointerDownPosRef.current.y;
        draggedDistanceRef.current = Math.max(draggedDistanceRef.current, Math.hypot(dx, dy));
      }}
      onPointerUp={() => {
        if (draggedDistanceRef.current < 9) {
          onOpen(pack.packNumber);
        }
        pointerDownPosRef.current = null;
      }}
      style={{
        position: 'absolute',
        left: `calc(50% + ${pack.pileX}%)`,
        top: `calc(50% + ${pack.pileY}%)`,
        marginLeft: '-46px',
        marginTop: '-64px',
        zIndex: pack.pileZ,
      }}
      className="w-[92px] h-[128px] sm:w-[104px] sm:h-[146px] cursor-grab select-none touch-none"
      role="button"
      tabIndex={0}
      aria-label={`Pack ${packLabel} — drag aside or click to rip for ${priceLabel}`}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(pack.packNumber);
        }
      }}
    >
      {wrapperBody}
    </motion.div>
  );
}
