import React from 'react';
import { Crown, RefreshCw, Trophy } from 'lucide-react';
import { LeaderboardEntry } from '../types/game';

interface WallOfShameProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
  compact?: boolean;
}

export function WallOfShame({
  entries,
  loading,
  error,
  onRefresh,
  compact = false,
}: WallOfShameProps) {
  return (
    <section
      id="wall-of-toh"
      className={compact ? 'space-y-4' : 'max-w-7xl mx-auto px-4 sm:px-6 pb-16 pt-4 space-y-5'}
    >
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono-tabular text-[#FF3366]">
            <Trophy className="w-3.5 h-3.5" />
            <span>Ranked by Most Packs Opened · Most Money Wasted</span>
          </div>
          <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
            Wall of Toh
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Singapore&apos;s unluckiest Black Hand legends sit at Rank #1. Public view · VIP invite required to submit.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="h-9 px-3.5 rounded-lg bg-[#111520] border border-white/10 hover:border-white/25 text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[#FF3366]/45 bg-[#FF3366]/10 px-4 py-3 text-sm text-rose-200"
        >
          {error}
        </div>
      )}

      <div className="bg-[#111520] border border-white/10 rounded-2xl overflow-hidden">
        {loading && entries.length === 0 ? (
          <div className="p-8 space-y-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="h-12 rounded-lg bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <Crown className="w-8 h-8 text-slate-600 mx-auto" />
            <div className="font-display font-bold text-base text-white">
              Nobody kena toh on the board yet
            </div>
            <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
              Pull your target card from the 60-pack Oripa and enter your VIP invite code in the victory screen to claim Rank #1.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400 font-medium">
                  <th className="py-3.5 px-4 w-16">Rank</th>
                  <th className="py-3.5 px-4">Collector</th>
                  <th className="py-3.5 px-4">Chase Target</th>
                  <th className="py-3.5 px-4 text-right">Packs Opened</th>
                  <th className="py-3.5 px-4 text-right">Money Wasted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6 text-sm">
                {entries.map((row, idx) => {
                  const rank = idx + 1;
                  const isWhale = row.packs_opened === 60;
                  return (
                    <tr
                      key={row.id}
                      className="hover:bg-white/[0.025] transition-colors"
                    >
                      <td className="py-3.5 px-4 font-mono-tabular font-bold">
                        <span
                          className={
                            rank === 1
                              ? 'text-[#F5B700]'
                              : rank === 2
                                ? 'text-slate-200'
                                : rank === 3
                                  ? 'text-amber-500'
                                  : 'text-slate-500'
                          }
                        >
                          #{rank}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-white">
                          {row.player_name}
                        </div>
                        <div className="text-xs text-slate-400">
                          {new Date(row.created_at).toLocaleDateString('en-SG', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-200 max-w-[220px] truncate">
                        {row.target_card}
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-bold">
                        <span className={isWhale ? 'text-[#F5B700]' : 'text-white'}>
                          {row.packs_opened}/60
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono-tabular font-bold text-[#FF3366]">
                        S${Number(row.money_wasted).toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
