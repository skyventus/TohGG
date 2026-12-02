import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import {
  claimSettingValueOnce,
  getLeaderboardEntries,
  getSettingValue,
  insertLeaderboardScore,
} from './src/db/leaderboard.ts';
import { optionalAuth, requireAuth, type AuthRequest } from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const INVITE_HASH_KEY = 'toh_invite_password_hash';
const ROAST_MESSAGE =
  'UNVERIFIED CASUAL — Score discarded. Beg the admin for an invite code to enter the Wall of Toh.';

function timingSafeComparePlaintext(provided: string, expected: string): boolean {
  const providedHash = crypto.createHash('sha256').update(provided).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(providedHash, expectedHash);
}

function hashInvitePassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyScryptPassword(provided: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  try {
    const derived = crypto.scryptSync(provided, salt, 64);
    const keyBuf = Buffer.from(keyHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  } catch {
    return false;
  }
}

function stripMatchingOuterQuotes(val: string): string {
  if (
    val.length >= 2 &&
    ((val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'")))
  ) {
    return val.slice(1, -1).trim();
  }
  return val;
}

async function isInvitePasswordValid(submittedPassword: string): Promise<boolean> {
  if (!submittedPassword || typeof submittedPassword !== 'string') {
    return false;
  }

  const trimmedSubmitted = submittedPassword.trim();
  if (!trimmedSubmitted) {
    return false;
  }

  const envPassword = process.env.TOH_INVITE_PASSWORD?.trim();
  if (envPassword && envPassword.length > 0) {
    if (timingSafeComparePlaintext(trimmedSubmitted, envPassword)) {
      return true;
    }
    const unquotedEnv = stripMatchingOuterQuotes(envPassword);
    if (
      unquotedEnv.length > 0 &&
      unquotedEnv !== envPassword &&
      timingSafeComparePlaintext(trimmedSubmitted, unquotedEnv)
    ) {
      return true;
    }
    return false;
  }

  const claimedHash = await getSettingValue(INVITE_HASH_KEY);
  if (claimedHash) {
    return verifyScryptPassword(trimmedSubmitted, claimedHash);
  }

  return false;
}

const ALLOWED_BADGE_TITLES = new Set([
  'Black Hand King',
  'Buzzwole Magnet',
  'Sponsoring Local Card Shops',
  'Reverse Holo Collector',
  '60/60 Full Clear Whale',
]);

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/me', requireAuth, (req: AuthRequest, res) => {
    res.json({
      uid: req.user?.uid ?? null,
      email: req.user?.email ?? null,
      name: req.user?.name ?? null,
    });
  });

  app.get('/api/invite-status', async (_req, res) => {
    try {
      const envConfigured = Boolean(process.env.TOH_INVITE_PASSWORD?.trim());
      if (envConfigured) {
        return res.json({ configured: true, source: 'env' });
      }
      const claimed = await getSettingValue(INVITE_HASH_KEY);
      return res.json({ configured: Boolean(claimed), source: claimed ? 'claimed' : 'none' });
    } catch (error) {
      console.error('Invite status check failed:', error);
      return res.status(500).json({ error: 'Unable to check invite status' });
    }
  });

  app.post('/api/admin/claim-invite-password', requireAuth, async (req: AuthRequest, res) => {
    try {
      if (process.env.TOH_INVITE_PASSWORD?.trim()) {
        return res.status(409).json({
          error: 'Invite password is already managed by server secrets.',
        });
      }

      const rawPassword = typeof req.body?.invite_password === 'string' ? req.body.invite_password.trim() : '';
      if (rawPassword.length < 4 || rawPassword.length > 64) {
        return res.status(400).json({
          error: 'Invite code must be between 4 and 64 characters.',
        });
      }

      const hashed = hashInvitePassword(rawPassword);
      const claimed = await claimSettingValueOnce(INVITE_HASH_KEY, hashed);
      if (!claimed) {
        return res.status(409).json({
          error: 'An invite password has already been claimed on this server.',
        });
      }

      return res.status(201).json({ ok: true, message: 'VIP invite code locked in.' });
    } catch (error) {
      console.error('Claim invite password error:', error);
      return res.status(500).json({ error: 'Failed to claim invite code.' });
    }
  });

  app.get('/api/leaderboard', async (_req, res) => {
    try {
      const rows = await getLeaderboardEntries(50);
      return res.json({ entries: rows });
    } catch (error: any) {
      console.error('Failed to fetch leaderboard:', error);
      return res.status(500).json({
        error: error?.message || 'Failed to load Wall of Toh.',
      });
    }
  });

  app.post('/api/submit-toh-score', optionalAuth, async (req: AuthRequest, res) => {
    try {
      const {
        player_name,
        badge_title,
        packs_opened,
        money_wasted,
        target_card,
        invite_password,
      } = req.body ?? {};

      const passwordOk = await isInvitePasswordValid(
        typeof invite_password === 'string' ? invite_password : ''
      );

      if (!passwordOk) {
        return res.status(403).json({
          error: ROAST_MESSAGE,
          code: 'INVALID_INVITE',
        });
      }

      const cleanName =
        typeof player_name === 'string' ? player_name.trim().slice(0, 40) : '';
      if (cleanName.length < 1) {
        return res.status(400).json({ error: 'Enter your collector name first lah.' });
      }

      const cleanBadge =
        typeof badge_title === 'string' && ALLOWED_BADGE_TITLES.has(badge_title.trim())
          ? badge_title.trim()
          : '';

      const parsedPacks = Number(packs_opened);
      if (
        !Number.isInteger(parsedPacks) ||
        parsedPacks < 1 ||
        parsedPacks > 60
      ) {
        return res.status(400).json({
          error: 'packs_opened must be a whole number between 1 and 60.',
        });
      }

      // Compute authoritative expected cost range for sanity (1..45 = S$35, 46..60 = S$68)
      const normalPacks = Math.min(parsedPacks, 45);
      const hotPacks = Math.max(0, parsedPacks - 45);
      const expectedCost = normalPacks * 35 + hotPacks * 68;
      const submittedCost = Number(money_wasted);
      const safeMoneyWasted =
        Number.isFinite(submittedCost) &&
        submittedCost >= 35 &&
        submittedCost <= expectedCost + 1
          ? expectedCost.toFixed(2)
          : expectedCost.toFixed(2);

      const cleanCard =
        typeof target_card === 'string' ? target_card.trim().slice(0, 80) : '';
      if (cleanCard.length < 1) {
        return res.status(400).json({ error: 'Target card name is required.' });
      }

      const inserted = await insertLeaderboardScore({
        playerName: cleanName,
        badgeTitle: parsedPacks === 60 ? '60/60 Full Clear Whale' : cleanBadge,
        packsOpened: parsedPacks,
        moneyWasted: safeMoneyWasted,
        targetCard: cleanCard,
        userUid: req.user?.uid ?? null,
      });

      return res.status(201).json({ entry: inserted });
    } catch (error: any) {
      console.error('Submit score failed:', error);
      return res.status(500).json({
        error: error?.message || 'Failed to record score.',
      });
    }
  });

  app.get('/api/cards/search', async (req, res) => {
    const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const sanitized = rawQuery.replace(/[^a-zA-Z0-9\s-]/g, '').trim().slice(0, 40);

    if (sanitized.length < 2) {
      return res.json({ cards: [], source: 'empty' });
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 5500);

    try {
      const apiUrl = new URL('https://api.pokemontcg.io/v2/cards');
      apiUrl.searchParams.set('q', `name:*${sanitized}*`);
      apiUrl.searchParams.set('pageSize', '12');

      const response = await fetch(apiUrl.toString(), {
        signal: controller.signal,
        headers: {
          Accept: 'application/json',
        },
      });

      if (!response.ok) {
        return res.json({ cards: [], source: 'fallback' });
      }

      const payload: any = await response.json();
      const rawCards: any[] = Array.isArray(payload?.data) ? payload.data : [];

      const mapped = rawCards.slice(0, 12).map((card) => {
        const prices = card?.tcgplayer?.prices ?? {};
        const marketPrice =
          prices?.holofoil?.market ??
          prices?.reverseHolofoil?.market ??
          prices?.normal?.market ??
          prices?.unlimitedHolofoil?.market ??
          null;

        const safeMarketValue =
          typeof marketPrice === 'number' && marketPrice > 0
            ? Math.round(marketPrice * 1.35 * 100) / 100
            : Math.round((88 + (String(card.id || '').length * 37) % 1400) * 100) / 100;

        const imgUrl = card?.images?.large || card?.images?.small || '';
        const safeImgUrl =
          typeof imgUrl === 'string' && imgUrl.startsWith('https://images.pokemontcg.io/')
            ? imgUrl
            : '';

        return {
          id: String(card.id || crypto.randomUUID()),
          name: String(card.name || 'Mystery Card'),
          setName: String(card?.set?.name || 'Pokémon TCG'),
          rarity: String(card?.rarity || 'Rare Holo'),
          hp: card?.hp ? `${card.hp} HP` : undefined,
          imageUrl: safeImgUrl,
          marketValue: safeMarketValue,
        };
      });

      return res.json({ cards: mapped, source: 'pokemontcg' });
    } catch {
      return res.json({ cards: [], source: 'fallback' });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`TohGG server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start TohGG server:', err);
  process.exit(1);
});
