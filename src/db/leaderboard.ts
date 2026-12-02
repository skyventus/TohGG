import { desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import { appSettings, leaderboard } from './schema.ts';

export async function getLeaderboardEntries(limit = 50) {
  try {
    return await db
      .select({
        id: leaderboard.id,
        player_name: leaderboard.playerName,
        badge_title: leaderboard.badgeTitle,
        packs_opened: leaderboard.packsOpened,
        money_wasted: leaderboard.moneyWasted,
        target_card: leaderboard.targetCard,
        created_at: leaderboard.createdAt,
      })
      .from(leaderboard)
      .orderBy(
        desc(leaderboard.packsOpened),
        desc(leaderboard.moneyWasted),
        desc(leaderboard.createdAt)
      )
      .limit(limit);
  } catch (error) {
    console.error('Database leaderboard query failed:', error);
    throw new Error('Failed to load the Wall of Toh leaderboard.', {
      cause: error,
    });
  }
}

export async function insertLeaderboardScore(input: {
  playerName: string;
  badgeTitle: string;
  packsOpened: number;
  moneyWasted: string;
  targetCard: string;
  userUid?: string | null;
}) {
  try {
    const rows = await db
      .insert(leaderboard)
      .values({
        playerName: input.playerName,
        badgeTitle: input.badgeTitle,
        packsOpened: input.packsOpened,
        moneyWasted: input.moneyWasted,
        targetCard: input.targetCard,
        userUid: input.userUid ?? null,
      })
      .returning({
        id: leaderboard.id,
        player_name: leaderboard.playerName,
        badge_title: leaderboard.badgeTitle,
        packs_opened: leaderboard.packsOpened,
        money_wasted: leaderboard.moneyWasted,
        target_card: leaderboard.targetCard,
        created_at: leaderboard.createdAt,
      });

    return rows[0];
  } catch (error) {
    console.error('Database leaderboard insert failed:', error);
    throw new Error('Failed to record your Tohness score.', { cause: error });
  }
}

export async function getSettingValue(key: string): Promise<string | null> {
  try {
    const rows = await db
      .select({ value: appSettings.value })
      .from(appSettings)
      .where(eq(appSettings.key, key))
      .limit(1);
    return rows[0]?.value ?? null;
  } catch (error) {
    console.error('Database setting lookup failed:', error);
    throw new Error('Failed to read server configuration.', { cause: error });
  }
}

export async function claimSettingValueOnce(
  key: string,
  value: string
): Promise<boolean> {
  try {
    const inserted = await db
      .insert(appSettings)
      .values({ key, value })
      .onConflictDoNothing({ target: appSettings.key })
      .returning({ key: appSettings.key });
    return inserted.length > 0;
  } catch (error) {
    console.error('Database setting claim failed:', error);
    throw new Error('Failed to save server configuration.', { cause: error });
  }
}
