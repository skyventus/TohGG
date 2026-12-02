import React, { useEffect, useState } from 'react';
import { Flame, Droplets, Leaf, Zap, Sparkles, Shield, CircleDot, Receipt, Award } from 'lucide-react';
import { BulkCard, ChaseCard, FloorTrollCard } from '../types/game';

interface ChaseCardVisualProps {
  card: ChaseCard;
  size?: 'sm' | 'md' | 'lg';
  shimmer?: boolean;
  className?: string;
}

export function ChaseCardVisual({
  card,
  size = 'md',
  shimmer = true,
  className = '',
}: ChaseCardVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (card.isParody && card.parodyId === 'swolezwole-gx') {
    return <SwoleZwoleParodyCard size={size} shimmer={shimmer} className={className} />;
  }

  const showPrimaryImg = Boolean(card.imageUrl && !imgFailed);
  const sizeClasses =
    size === 'sm'
      ? 'w-14 h-20 rounded-md'
      : size === 'lg'
        ? 'w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl'
        : 'w-full aspect-[2.5/3.5] rounded-xl';

  if (showPrimaryImg) {
    return (
      <div
        className={`relative overflow-hidden bg-[#121622] border border-white/15 shadow-2xl select-none ${sizeClasses} ${className}`}
      >
        <img
          src={card.imageUrl}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
          loading="lazy"
        />
        {shimmer && <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-55" />}
      </div>
    );
  }

  // Fallback high-fidelity TCG card frame (uses local generated art if present, else custom foil art)
  return (
    <div
      className={`relative overflow-hidden border-2 border-[#F5B700]/70 shadow-2xl select-none flex flex-col ${sizeClasses} ${className}`}
      style={{
        background: `linear-gradient(145deg, ${card.accentFrom || '#1E293B'} 0%, #0D111B 58%, ${card.accentTo || '#F5B700'} 135%)`,
      }}
    >
      {size === 'sm' ? (
        <div className="w-full h-full relative">
          {card.fallbackArtUrl ? (
            <img
              src={card.fallbackArtUrl}
              alt={card.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-1 text-center">
              <span className="text-[9px] font-bold text-white leading-tight line-clamp-2">
                {card.name}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="relative z-10 flex flex-col h-full p-2.5 sm:p-3 text-white">
          <div className="flex items-center justify-between gap-1 pb-1.5">
            <span className="font-display font-bold text-xs sm:text-sm truncate tracking-tight">
              {card.name}
            </span>
            <span className="font-mono-tabular text-[11px] font-bold text-[#F5B700] shrink-0">
              {card.hp || '280 HP'}
            </span>
          </div>

          <div className="relative flex-1 rounded-lg overflow-hidden border border-white/25 bg-[#090B10]">
            {card.fallbackArtUrl ? (
              <img
                src={card.fallbackArtUrl}
                alt={card.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex flex-col items-center justify-center p-4 text-center"
                style={{
                  background: `radial-gradient(circle at 50% 35%, ${card.accentTo || '#F5B700'}55, #090B10 75%)`,
                }}
              >
                <Sparkles className="w-10 h-10 text-[#F5B700] mb-2 opacity-90" />
                <span className="font-display text-base font-bold text-white leading-snug">
                  {card.name}
                </span>
                <span className="text-[11px] text-slate-300 mt-1">{card.rarity}</span>
              </div>
            )}
          </div>

          <div className="pt-2 space-y-1">
            <div className="flex items-center justify-between text-[10px] text-slate-300">
              <span className="truncate">{card.setName}</span>
              <span className="font-mono-tabular text-[#F5B700] font-semibold shrink-0">
                ${card.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {card.rarity}
            </div>
          </div>
        </div>
      )}

      {shimmer && <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-65" />}
    </div>
  );
}

export function SwoleZwoleParodyCard({
  size = 'lg',
  shimmer = true,
  className = '',
}: {
  size?: 'sm' | 'md' | 'lg';
  shimmer?: boolean;
  className?: string;
}) {
  const sizeClasses =
    size === 'sm'
      ? 'w-14 h-20 rounded-md'
      : size === 'lg'
        ? 'w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl'
        : 'w-full aspect-[2.5/3.5] rounded-xl';

  if (size === 'sm') {
    return (
      <div
        className={`relative overflow-hidden border-2 border-[#FF3366] bg-[#2A0912] ${sizeClasses} ${className}`}
      >
        <img
          src="/src/assets/images/parody_swolezwole_1796145803280.jpg"
          alt="Swole-zwole GX"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
        {shimmer && <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-60" />}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden border-[3px] border-[#F5B700] shadow-[0_0_40px_rgba(255,51,102,0.45)] select-none flex flex-col bg-gradient-to-br from-[#6B0F1A] via-[#1B0810] to-[#991B1B] ${sizeClasses} ${className}`}
    >
      <div className="relative z-10 flex flex-col h-full p-3 text-white">
        {/* Top bar */}
        <div className="flex items-baseline justify-between gap-2 pb-1.5 border-b border-amber-400/30">
          <div className="min-w-0">
            <span className="block text-[9px] font-mono-tabular text-amber-300 tracking-wider">
              ULTRA BEAST PARODY
            </span>
            <h4 className="font-display font-extrabold text-sm sm:text-base text-white truncate">
              Swole-zwole GX
            </h4>
          </div>
          <span className="font-mono-tabular font-bold text-sm sm:text-base text-[#FF4D79] shrink-0">
            999 HP
          </span>
        </div>

        {/* Art Window */}
        <div className="relative flex-1 my-2 rounded-lg overflow-hidden border-2 border-amber-300/60 bg-black">
          <img
            src="/src/assets/images/parody_swolezwole_1796145803280.jpg"
            alt="Swole-zwole GX flexing biceps"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent px-2 py-1">
            <span className="font-mono-tabular text-[9px] text-amber-300 font-semibold">
              NO. 794 · SWOLE FLEX EDITION
            </span>
          </div>
        </div>

        {/* Ability Box */}
        <div className="rounded-lg bg-black/55 border border-rose-500/40 p-2 space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] font-bold text-[#FF4D79] uppercase tracking-wide">
              Ability: Wallet Drain
            </span>
            <span className="font-mono-tabular text-[11px] font-bold text-slate-300">0 DMG</span>
          </div>
          <p className="text-[11px] leading-snug text-slate-200">
            Intimidates your bank account. Does 0 damage.
          </p>
        </div>

        <div className="mt-1.5 flex items-center justify-between text-[9px] font-mono-tabular text-amber-200/80">
          <span>Weakness: PayNow Limit</span>
          <span>Value: $0.88</span>
        </div>
      </div>

      {shimmer && <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-70" />}
    </div>
  );
}

export function FloorTrollCardVisual({
  card,
  className = '',
}: {
  card: FloorTrollCard;
  className?: string;
}) {
  if (card.id === 'floor-creased-weedle') {
    return (
      <div
        className={`relative w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl bg-[#D6D3CD] p-2.5 shadow-2xl border-2 border-slate-400/60 flex flex-col select-none ${className}`}
      >
        {/* Fake TOH 1.5 Grading Slab Label */}
        <div className="rounded-lg bg-white border-2 border-[#DC2626] px-2.5 py-1.5 mb-2 flex items-center justify-between text-slate-900">
          <div className="min-w-0">
            <div className="text-[9px] font-mono-tabular font-bold text-[#DC2626]">
              TOH AUTHENTICATION · POP 1
            </div>
            <div className="text-[11px] font-extrabold truncate">CREASED WEEDLE (1999)</div>
          </div>
          <div className="text-right shrink-0 pl-2 border-l border-slate-200">
            <div className="text-[8px] font-mono-tabular text-slate-500">GRADE</div>
            <div className="font-mono-tabular font-black text-base text-[#DC2626] leading-none">
              1.5
            </div>
          </div>
        </div>

        {/* Inner Card with visible diagonal crease */}
        <div className="relative flex-1 rounded-xl overflow-hidden border-2 border-amber-700/70 bg-[#2C2014] flex flex-col p-2">
          <div className="flex justify-between items-center text-[11px] font-bold text-amber-100 pb-1">
            <span>Weedle (Folded)</span>
            <span className="font-mono-tabular text-amber-300">40 HP</span>
          </div>
          <div className="relative flex-1 rounded-md overflow-hidden border border-amber-500/40">
            <img
              src={card.artUrl || '/src/assets/images/parody_creased_weedle_1796145804552.jpg'}
              alt="TOH 1.5 Creased Weedle"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="pt-1.5 text-[10px] text-amber-200/90 leading-tight">
            Poison Sting — Inflicts mild regret on the puller.
          </div>

          {/* Dramatic diagonal paper crease line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(128deg, transparent 47.5%, rgba(255,255,255,0.68) 49.4%, rgba(20,14,10,0.65) 50.6%, transparent 52.5%)',
            }}
          />
        </div>
      </div>
    );
  }

  if (card.id === 'floor-resealed-receipt') {
    return (
      <div
        className={`relative w-64 sm:w-72 aspect-[2.5/3.5] rounded-xl bg-[#F7F4EC] text-slate-900 p-4 shadow-2xl border border-slate-300 flex flex-col justify-between font-mono-tabular select-none overflow-hidden ${className}`}
      >
        <div className="space-y-2">
          <div className="flex items-center justify-between border-b border-dashed border-slate-400 pb-2">
            <Receipt className="w-5 h-5 text-rose-600" />
            <span className="text-[10px] font-bold text-rose-600">HOT GLUE CERTIFIED</span>
          </div>
          <div className="text-center py-1">
            <div className="text-sm font-black tracking-tight">AH BENG CAROUSELL TCG</div>
            <div className="text-[10px] text-slate-500">"UNWEIGHED TRUST ME BRO"</div>
          </div>
          <div className="border-y border-dashed border-slate-400 py-2.5 space-y-1.5 text-[11px]">
            <div className="flex justify-between">
              <span>1x Mystery Oripa</span>
              <span>S$35.00</span>
            </div>
            <div className="flex justify-between">
              <span>1x Glue Gun Reseal</span>
              <span>FREE</span>
            </div>
            <div className="flex justify-between text-rose-600 font-bold">
              <span>Hit Chance</span>
              <span>0.00%</span>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-center">
          <div className="border-2 border-rose-600 text-rose-600 font-black text-xs py-1.5 px-2 -rotate-3">
            NO REFUND · NO EXCHANGE
          </div>
          <div className="text-[10px] text-slate-500">MARKET VALUE: $0.00</div>
        </div>
      </div>
    );
  }

  if (card.id === 'floor-penny-sleeve') {
    return (
      <div
        className={`relative w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl p-4 shadow-2xl border-2 border-slate-300/40 flex flex-col justify-between select-none overflow-hidden ${className}`}
        style={{
          background:
            'linear-gradient(150deg, rgba(226,232,240,0.22) 0%, rgba(148,163,184,0.10) 45%, rgba(255,255,255,0.24) 100%)',
          backdropFilter: 'blur(8px)',
        }}
      >
        {/* Top open plastic lip */}
        <div className="h-3 -mx-4 -mt-4 border-b border-white/25 bg-white/10" />
        {/* Smudge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-1/3 left-1/4 w-28 h-24 rounded-full bg-white/15 blur-xl"
        />

        <div className="relative z-10 text-center my-auto space-y-3">
          <div className="mx-auto w-14 h-14 rounded-full border border-white/25 bg-white/10 flex items-center justify-center">
            <Shield className="w-7 h-7 text-slate-200" />
          </div>
          <div>
            <h4 className="font-display font-bold text-lg text-white">1x Used Penny Sleeve</h4>
            <p className="text-xs text-slate-300 mt-1">
              Slightly cloudy · Pre-loved at Sim Lim
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-amber-300 font-semibold">
            Value: $0.01 (Card Not Included)
          </div>
        </div>

        <div className="relative z-10 border-t border-white/15 pt-2 flex justify-between text-[10px] font-mono-tabular text-slate-300">
          <span>ULTRA PRO (SCUFFED)</span>
          <span>FLOOR BAIT</span>
        </div>
      </div>
    );
  }

  // Reverse Holo Basic Energy
  return <ReverseHoloEnergyVisual card={card} className={className} />;
}

function ReverseHoloEnergyVisual({
  card,
  className = '',
}: {
  card: FloorTrollCard;
  className?: string;
}) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'none'>(
    card.imageUrl ? 'primary' : card.artUrl ? 'fallback' : 'none',
  );

  useEffect(() => {
    setImgStage(card.imageUrl ? 'primary' : card.artUrl ? 'fallback' : 'none');
  }, [card.id, card.imageUrl, card.artUrl]);

  if (imgStage === 'primary' && card.imageUrl) {
    return (
      <div
        className={`relative w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl shadow-2xl border-[3px] border-cyan-300/85 select-none overflow-hidden bg-[#0D111B] ${className}`}
      >
        <img
          src={card.imageUrl}
          alt={card.name}
          referrerPolicy="no-referrer"
          onError={() => setImgStage(card.artUrl ? 'fallback' : 'none')}
          className="w-full h-full object-cover"
        />
        <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-80" />
        <div className="absolute top-2.5 right-2.5 z-10 rounded-md bg-slate-950/85 border border-cyan-300/60 px-2 py-0.5 font-mono-tabular text-[10px] font-bold text-cyan-300 shadow">
          REVERSE HOLO
        </div>
        <div className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/95 via-black/75 to-transparent px-3 pt-6 pb-2.5 flex items-center justify-between text-[11px] font-mono-tabular text-slate-200">
          <span className="truncate font-semibold text-white">Reverse Holo Energy</span>
          <span className="text-cyan-300 font-bold shrink-0">S${card.value.toFixed(2)}</span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative w-64 sm:w-72 aspect-[2.5/3.5] rounded-2xl p-3 shadow-2xl border-[3px] border-cyan-300/80 flex flex-col justify-between select-none overflow-hidden bg-gradient-to-br from-slate-800 via-indigo-950 to-cyan-950 ${className}`}
    >
      <div className="relative z-10 flex items-center justify-between text-white">
        <span className="font-display font-bold text-sm">Basic Energy</span>
        <span className="font-mono-tabular text-[10px] text-cyan-300 font-bold">REVERSE HOLO</span>
      </div>

      {imgStage === 'fallback' && card.artUrl ? (
        <div className="relative z-10 flex-1 my-2.5 rounded-xl overflow-hidden border-2 border-cyan-300/50 bg-[#090B10]">
          <img
            src={card.artUrl}
            alt={card.name}
            referrerPolicy="no-referrer"
            onError={() => setImgStage('none')}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="relative z-10 my-auto flex flex-col items-center justify-center">
          <div className="w-28 h-28 rounded-full border-4 border-white/30 bg-gradient-to-tr from-cyan-400/30 via-fuchsia-400/30 to-amber-300/40 flex items-center justify-center shadow-[0_0_32px_rgba(0,229,255,0.4)]">
            <Zap className="w-14 h-14 text-white drop-shadow" />
          </div>
          <span className="mt-4 font-display font-bold text-base text-white text-center">
            Reverse Holo Basic Energy
          </span>
          <span className="text-[11px] text-cyan-200/80 mt-0.5">
            All that rainbow flash for S$0.10
          </span>
        </div>
      )}

      <div className="relative z-10 flex items-center justify-between text-[10px] font-mono-tabular text-slate-300 border-t border-white/15 pt-2">
        <span>ENERGY · BULK BIN</span>
        <span>S${card.value.toFixed(2)}</span>
      </div>

      <div className="pointer-events-none absolute inset-0 holo-shimmer opacity-85" />
    </div>
  );
}

export function BulkCardVisual({ card }: { card: BulkCard }) {
  const [imgStage, setImgStage] = useState<'primary' | 'fallback' | 'none'>(
    card.imageUrl ? 'primary' : card.fallbackArtUrl ? 'fallback' : 'none',
  );

  useEffect(() => {
    setImgStage(card.imageUrl ? 'primary' : card.fallbackArtUrl ? 'fallback' : 'none');
  }, [card.id, card.imageUrl, card.fallbackArtUrl]);

  const IconMap = {
    fire: Flame,
    water: Droplets,
    grass: Leaf,
    lightning: Zap,
    psychic: Sparkles,
    fighting: Award,
    colorless: CircleDot,
  };
  const ColorMap = {
    fire: 'from-orange-950/90 to-[#141824] text-orange-400 border-orange-500/30',
    water: 'from-sky-950/90 to-[#141824] text-sky-400 border-sky-500/30',
    grass: 'from-emerald-950/90 to-[#141824] text-emerald-400 border-emerald-500/30',
    lightning: 'from-amber-950/90 to-[#141824] text-amber-400 border-amber-500/30',
    psychic: 'from-purple-950/90 to-[#141824] text-purple-400 border-purple-500/30',
    fighting: 'from-amber-950/90 to-[#141824] text-amber-500 border-amber-600/30',
    colorless: 'from-slate-800/90 to-[#141824] text-slate-300 border-slate-500/30',
  };

  const Icon = IconMap[card.element];
  const theme = ColorMap[card.element];

  if (imgStage === 'primary' && card.imageUrl) {
    return (
      <div className="flex flex-col items-center gap-3 select-none">
        <div className="relative w-56 sm:w-60 aspect-[2.5/3.5] rounded-2xl overflow-hidden border border-white/15 bg-[#0B0E16] shadow-2xl">
          <img
            src={card.imageUrl}
            alt={card.name}
            referrerPolicy="no-referrer"
            onError={() => setImgStage(card.fallbackArtUrl ? 'fallback' : 'none')}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="w-60 sm:w-64 space-y-1 text-center">
          <div className="flex items-center justify-center gap-2">
            <span className="font-display font-bold text-sm text-white truncate">{card.name}</span>
            <span className="font-mono-tabular text-xs font-semibold text-rose-400 shrink-0">
              S${card.value.toFixed(2)}
            </span>
          </div>
          <p className="text-xs text-slate-400 leading-snug">{card.roastLine}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-56 sm:w-60 aspect-[2.5/3.5] rounded-2xl bg-gradient-to-b ${theme} border p-3.5 flex flex-col justify-between shadow-xl select-none`}
    >
      <div className="flex items-center justify-between gap-2 text-white">
        <span className="font-display font-bold text-sm truncate">{card.name}</span>
        <Icon className="w-4 h-4 shrink-0" />
      </div>

      {imgStage === 'fallback' && card.fallbackArtUrl ? (
        <div className="relative flex-1 my-2.5 rounded-lg overflow-hidden bg-[#0B0E16] border border-white/15">
          <img
            src={card.fallbackArtUrl}
            alt={card.name}
            referrerPolicy="no-referrer"
            onError={() => setImgStage('none')}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div className="flex-1 my-2.5 rounded-lg bg-[#0B0E16] border border-white/10 flex flex-col items-center justify-center p-4 text-center">
          <Icon className="w-12 h-12 opacity-60 mb-3" />
          <span className="text-xs font-medium text-slate-300">{card.setLine}</span>
        </div>
      )}

      <div className="space-y-1">
        <p className="text-[11px] text-slate-400 leading-snug">{card.roastLine}</p>
        <div className="flex items-center justify-between pt-1 border-t border-white/10 font-mono-tabular text-[11px] text-slate-400">
          <span>COMMON DUD</span>
          <span className="text-rose-400">S${card.value.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
