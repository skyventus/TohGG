import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';
import {
  Award,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Lock,
  RotateCcw,
  Send,
  Trophy,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  buildReceiptShareText,
  downloadReceiptPng,
  getTohnessVerdict,
} from '../lib/receipt';
import { ChaseCard, LeaderboardEntry, RunStats } from '../types/game';
import { ChaseCardVisual } from './CardVisual';

interface VictoryModalProps {
  targetCard: ChaseCard;
  winningPackNumber: number;
  stats: RunStats;
  onPlayAgain: () => void;
  onDismiss: () => void;
  onScoreSubmitted: (entry: LeaderboardEntry) => void;
  onNotify: (msg: string) => void;
}

export function VictoryModal({
  targetCard,
  winningPackNumber,
  stats,
  onPlayAgain,
  onDismiss,
  onScoreSubmitted,
  onNotify,
}: VictoryModalProps) {
  const { user, getIdToken } = useAuth();
  const isFullClearWhale = stats.packsOpened === 60;
  const verdict = getTohnessVerdict(stats.packsOpened);

  const [playerName, setPlayerName] = useState(user?.displayName || '');
  const [invitePassword, setInvitePassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submittedEntry, setSubmittedEntry] = useState<LeaderboardEntry | null>(null);
  const [roastError, setRoastError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const hasPrefilledNameRef = useRef(Boolean(user?.displayName));
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (user?.displayName && !hasPrefilledNameRef.current) {
      setPlayerName(user.displayName);
      hasPrefilledNameRef.current = true;
    }
  }, [user]);

  useEffect(() => {
    const fireConfetti = () => {
      confetti({
        particleCount: 85,
        spread: 75,
        origin: { y: 0.55 },
        colors: ['#F5B700', '#00E5FF', '#FF3366', '#FFFFFF'],
      });
    };
    fireConfetti();
    const secondBurst = window.setTimeout(() => {
      confetti({
        particleCount: 55,
        angle: 60,
        spread: 60,
        origin: { x: 0.1, y: 0.6 },
        colors: ['#F5B700', '#00E5FF', '#FF3366'],
      });
      confetti({
        particleCount: 55,
        angle: 120,
        spread: 60,
        origin: { x: 0.9, y: 0.6 },
        colors: ['#F5B700', '#00E5FF', '#FF3366'],
      });
    }, 320);

    return () => window.clearTimeout(secondBurst);
  }, []);

  const handleCopyStats = async () => {
    const text = buildReceiptShareText(targetCard, stats);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onNotify('Certificate of Tohness copied! Paste into WhatsApp / Telegram group chat.');
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      onNotify('Could not access clipboard — try Download Receipt instead.');
    }
  };

  const handleDownloadReceipt = () => {
    downloadReceiptPng(targetCard, stats);
    onNotify('Receipt PNG downloaded.');
  };

  const handleSubmitVip = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoastError(null);

    const trimmedName = playerName.trim();
    if (!trimmedName) {
      setRoastError('Enter your Collector Name first lah.');
      nameInputRef.current?.focus();
      return;
    }

    setSubmitting(true);

    try {
      const token = await getIdToken().catch(() => null);
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const res = await fetch('/api/submit-toh-score', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          player_name: trimmedName,
          packs_opened: stats.packsOpened,
          money_wasted: stats.moneySpent,
          target_card: targetCard.name,
          invite_password: invitePassword,
        }),
      });

      const rawText = await res.text();
      let data: any = null;
      try {
        data = rawText ? JSON.parse(rawText) : null;
      } catch {
        data = null;
      }

      if (!res.ok) {
        setRoastError(
          data?.error ||
            'UNVERIFIED CASUAL — Score discarded. Beg the admin for an invite code to enter the Wall of Toh.'
        );
        return;
      }

      if (data?.entry) {
        setSubmittedEntry(data.entry);
        onScoreSubmitted(data.entry);
        onNotify('Immortalised on the Wall of Toh!');
      } else {
        setRoastError('Unexpected server response. Please try again.');
      }
    } catch {
      setRoastError('Network error submitting to the Wall of Toh. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md p-4 sm:p-6">
      <div className="min-h-full flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.92, opacity: 0, y: 18 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-5xl bg-[#111520] border border-[#F5B700]/45 rounded-2xl p-5 sm:p-8 shadow-2xl space-y-6"
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close victory modal"
            className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-2 font-mono-tabular text-xs font-bold text-[#F5B700] tracking-wider">
              <Trophy className="w-4 h-4" />
              PULLED ON PACK #{String(winningPackNumber).padStart(2, '0')} · {stats.packsOpened}/60 OPENED
            </div>
            <h2 className="font-display font-extrabold text-3xl sm:text-4xl text-white [text-wrap:balance]">
              {isFullClearWhale
                ? '60/60 FULL CLEAR WHALE ACHIEVED!'
                : `FINALLY FOUND ${targetCard.name.toUpperCase()}!`}
            </h2>
            <p className="text-sm text-slate-300">{verdict.comment}</p>
          </div>

          {/* Exclusive 60/60 Whale Banner */}
          {isFullClearWhale && (
            <div className="rounded-xl border border-[#F5B700] bg-gradient-to-r from-[#422006] via-[#2B1706] to-[#422006] px-5 py-3 flex items-center justify-center gap-3 text-center">
              <Award className="w-6 h-6 text-[#F5B700] shrink-0" />
              <span className="font-display font-extrabold text-sm sm:text-base text-[#F5B700] tracking-wide">
                EXCLUSIVE BADGE UNLOCKED: 60/60 FULL CLEAR WHALE · PEAK SINGAPORE TOHNESS
              </span>
            </div>
          )}

          {/* Main 3-part Grid: Pulled Card | Shareable Receipt | VIP Hall of Shame Form */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Pulled Target Card */}
            <div className="lg:col-span-4 flex flex-col items-center gap-3">
              <ChaseCardVisual card={targetCard} size="lg" shimmer />
              <div className="text-center">
                <div className="font-display font-bold text-base text-white">
                  {targetCard.name}
                </div>
                <div className="text-xs text-slate-400 font-mono-tabular">
                  Market Value ${targetCard.marketValue.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                </div>
              </div>
            </div>

            {/* Middle: Shareable Certificate of Tohness Receipt Card */}
            <div className="lg:col-span-4">
              <div className="rounded-t-xl bg-[#F8F6F0] text-slate-900 p-5 font-mono-tabular shadow-xl">
                <div className="text-center border-b border-dashed border-slate-400 pb-3 mb-3">
                  <div className="font-display font-extrabold text-lg tracking-tight text-slate-950">
                    CERTIFICATE OF TOHNESS
                  </div>
                  <div className="text-[10px] text-slate-500">
                    TOHGG BREAK STUDIO · SIM LIM #04-60
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">TARGET</span>
                    <span className="font-bold text-right truncate max-w-[165px]">
                      {targetCard.name}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">PACKS OPENED</span>
                    <span className="font-bold">{stats.packsOpened} / 60</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">MONEY WASTED</span>
                    <span className="font-bold text-rose-600">
                      S${stats.moneySpent.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">WORST STREAK</span>
                    <span className="font-bold">{stats.worstDryStreak} duds</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">FLOOR BAITS</span>
                    <span className="font-bold">{stats.floorTrollsHit} / 4</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-slate-500">FINAL ROI</span>
                    <span
                      className={`font-bold ${
                        stats.roiPercent < 0 ? 'text-rose-600' : 'text-emerald-700'
                      }`}
                    >
                      {stats.roiPercent > 0 ? '+' : ''}
                      {stats.roiPercent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-dashed border-slate-400 text-center">
                  <div className="inline-block border-2 border-slate-900 px-2.5 py-1 text-[11px] font-black">
                    {verdict.rankLabel}
                  </div>
                </div>
              </div>
              <div className="h-3.5 receipt-edge" />

              <div className="mt-3 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleCopyStats}
                  className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copied!' : 'Copy Stats'}
                </button>
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="h-10 px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Receipt
                </button>
              </div>
            </div>

            {/* Right: VIP Wall of Toh Submission Form */}
            <div className="lg:col-span-4 bg-[#0B0E16] border border-white/10 rounded-xl p-5 space-y-4">
              <div>
                <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#F5B700]" />
                  Enter the Wall of Toh
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Invite-only VIP leaderboard. Higher packs opened &amp; money wasted ranks #1.
                </p>
              </div>

              {submittedEntry ? (
                <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/30 p-4 space-y-2">
                  <div className="text-sm font-bold text-emerald-300">
                    Confirmed! Score Immortalised
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    <span className="font-semibold text-white">{submittedEntry.player_name}</span>{' '}
                    entered with{' '}
                    <span className="font-mono-tabular text-[#F5B700]">
                      {submittedEntry.packs_opened}/60 packs
                    </span>{' '}
                    and{' '}
                    <span className="font-mono-tabular text-[#FF3366]">
                      ${Number(submittedEntry.money_wasted).toFixed(2)}
                    </span>{' '}
                    wasted.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmitVip} noValidate className="space-y-3">
                  <div>
                    <label htmlFor="toh-player-name" className="block text-xs text-slate-300 mb-1">
                      Collector Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="toh-player-name"
                      type="text"
                      maxLength={40}
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      placeholder="e.g. Ah Boy, BlackHandSG"
                      className="w-full h-10 px-3 rounded-lg bg-[#111520] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F5B700]"
                    />
                  </div>

                  <div>
                    <label htmlFor="toh-invite-pass" className="block text-xs text-slate-300 mb-1">
                      VIP Invite Password
                    </label>
                    <div className="relative">
                      <input
                        id="toh-invite-pass"
                        type={showPassword ? 'text' : 'password'}
                        value={invitePassword}
                        onChange={(e) => setInvitePassword(e.target.value)}
                        placeholder="Enter VIP invite code..."
                        className="w-full h-10 pl-3 pr-10 rounded-lg bg-[#111520] border border-white/15 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-[#F5B700]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {roastError && (
                    <div
                      role="alert"
                      className="rounded-lg border border-[#FF3366]/60 bg-[#FF3366]/12 p-3 text-xs text-rose-200 leading-relaxed font-medium"
                    >
                      {roastError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full h-10 px-4 rounded-xl bg-[#F5B700] text-[#090B10] font-display font-extrabold text-sm hover:bg-[#ffc61a] disabled:opacity-60 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    {submitting ? 'Verifying VIP Code...' : 'Submit to Wall of Toh'}
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Bottom Play Again Footer */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onDismiss}
              className="text-xs sm:text-sm text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              Inspect Board &amp; Wall of Toh
            </button>
            <button
              type="button"
              onClick={onPlayAgain}
              className="h-11 px-6 rounded-xl bg-white text-[#090B10] font-display font-extrabold text-sm hover:bg-slate-200 transition-colors inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again (New 60 Packs)
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
