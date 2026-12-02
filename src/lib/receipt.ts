import { ChaseCard, RunStats } from '../types/game';

export function getTohnessVerdict(packsOpened: number): {
  rankLabel: string;
  comment: string;
} {
  if (packsOpened === 60) {
    return {
      rankLabel: '60/60 FULL CLEAR WHALE',
      comment: 'Opened literally every single pack. Local card shop auntie named her dog after you.',
    };
  }
  if (packsOpened >= 46) {
    return {
      rankLabel: 'HOT POOL VICTIM',
      comment: 'Kenah $68 surge pricing and still kept swiping PayNow. Respect the dedication.',
    };
  }
  if (packsOpened >= 25) {
    return {
      rankLabel: 'CERTIFIED BLACK HAND',
      comment: 'Sponsoring Sim Lim card shops one bulk Bidoof at a time.',
    };
  }
  if (packsOpened >= 10) {
    return {
      rankLabel: 'AVERAGE SG COLLECTOR',
      comment: 'Could have bought the single card outright, chose emotional damage instead.',
    };
  }
  if (packsOpened === 1) {
    return {
      rankLabel: 'PACK #1 SNIPER (CONFIRM RIGGED)',
      comment: 'Hello Polis? Check this guy pack weight scale right now.',
    };
  }
  return {
    rankLabel: 'LUCKY KIASU PULLER',
    comment: 'Escaped before Hot Pool. Better go buy 4D tonight.',
  };
}

export function buildReceiptShareText(targetCard: ChaseCard, stats: RunStats): string {
  const verdict = getTohnessVerdict(stats.packsOpened);
  return [
    '==============================',
    '   TOHGG CERTIFICATE OF TOHNESS',
    "   Singapore's #1 TCG Pain Sim",
    '==============================',
    `Chase Target : ${targetCard.name}`,
    stats.wasBuzzwoleHijacked
      ? `Plot Twist   : HIJACKED BY SWOLE-ZWOLE GX!`
      : `Est. Market  : $${targetCard.marketValue.toFixed(2)}`,
    `Packs Opened : ${stats.packsOpened} / 60`,
    `Money Wasted : $${stats.moneySpent.toFixed(2)}`,
    `Floor Baits  : ${stats.floorTrollsHit} / 4`,
    `Worst Streak : ${stats.worstDryStreak} duds in a row`,
    `Hot Pool $68 : ${stats.hotPoolTriggered ? 'YES (KENNA SURGED)' : 'Escaped'}`,
    `Final ROI    : ${stats.roiPercent.toFixed(1)}%`,
    `Verdict      : ${verdict.rankLabel}`,
    '==============================',
    'Try your Black Hand on TohGG!',
  ].join('\n');
}

export function downloadReceiptPng(targetCard: ChaseCard, stats: RunStats) {
  const verdict = getTohnessVerdict(stats.packsOpened);
  const canvas = document.createElement('canvas');
  const width = 640;
  const height = 860;
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Thermal receipt paper background
  ctx.fillStyle = '#F8F6F0';
  ctx.fillRect(0, 0, width, height);

  // Dark accent header bar
  ctx.fillStyle = '#0B0E17';
  ctx.fillRect(0, 0, width, 128);

  ctx.fillStyle = '#F5B700';
  ctx.font = '800 38px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('TOHGG', width / 2, 58);

  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 16px monospace';
  ctx.fillText('CERTIFICATE OF TOHNESS · SIM LIM #04-60', width / 2, 92);
  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 13px monospace';
  ctx.fillText(new Date().toLocaleString('en-SG'), width / 2, 114);

  const drawDashedLine = (y: number) => {
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 2;
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.moveTo(42, y);
    ctx.lineTo(width - 42, y);
    ctx.stroke();
    ctx.setLineDash([]);
  };

  let y = 178;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0F172A';
  ctx.font = '800 22px monospace';
  ctx.fillText(verdict.rankLabel, width / 2, y);

  y += 28;
  ctx.fillStyle = '#475569';
  ctx.font = '500 14px sans-serif';
  ctx.fillText(
    stats.wasBuzzwoleHijacked
      ? 'WARNING: Original target hijacked by Swole-zwole GX'
      : `Target Locked: ${targetCard.setName}`,
    width / 2,
    y
  );

  y += 30;
  drawDashedLine(y);
  y += 44;

  const rows: Array<[string, string, boolean?]> = [
    ['CHASE CARD', targetCard.name.slice(0, 26)],
    ['PACKS OPENED', `${stats.packsOpened} / 60`],
    ['MONEY WASTED', `$${stats.moneySpent.toFixed(2)}`, true],
    ['PULL VALUE', `$${stats.pullValue.toFixed(2)}`],
    ['FINAL ROI', `${stats.roiPercent.toFixed(1)}%`, stats.roiPercent < 0],
    ['WORST DRY STREAK', `${stats.worstDryStreak} packs`],
    ['FLOOR TROLL BAITS', `${stats.floorTrollsHit} / 4 hit`],
    ['HOT POOL ($68/PK)', stats.hotPoolTriggered ? 'TRIGGERED' : 'ESCAPED'],
  ];

  rows.forEach(([label, val, highlight]) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#475569';
    ctx.font = '600 16px monospace';
    ctx.fillText(label, 46, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = highlight ? '#DC2626' : '#0F172A';
    ctx.font = '700 18px monospace';
    ctx.fillText(val, width - 46, y);
    y += 44;
  });

  y += 8;
  drawDashedLine(y);
  y += 44;

  // Stamp box
  ctx.strokeStyle = stats.packsOpened === 60 ? '#B45309' : '#DC2626';
  ctx.lineWidth = 3;
  ctx.strokeRect(92, y - 24, width - 184, 72);
  ctx.textAlign = 'center';
  ctx.fillStyle = stats.packsOpened === 60 ? '#B45309' : '#DC2626';
  ctx.font = '800 22px monospace';
  ctx.fillText(
    stats.packsOpened === 60 ? '60/60 FULL CLEAR WHALE' : 'NO REFUND · CONFIRM TOH',
    width / 2,
    y + 18
  );

  y += 96;
  ctx.fillStyle = '#64748B';
  ctx.font = '500 13px monospace';
  ctx.fillText('THANK YOU FOR SPONSORING LOCAL CARD SHOPS', width / 2, y);

  // Barcode stripes
  y += 22;
  ctx.fillStyle = '#0F172A';
  for (let x = 140; x < width - 140; x += 6) {
    const barW = (x * 7) % 4 === 0 ? 4 : 2;
    ctx.fillRect(x, y, barW, 44);
  }

  const link = document.createElement('a');
  link.download = `tohgg-receipt-${stats.packsOpened}packs.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
}
