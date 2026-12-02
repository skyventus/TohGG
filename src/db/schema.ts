import {
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const leaderboard = pgTable('leaderboard', {
  id: uuid('id').defaultRandom().primaryKey(),
  playerName: text('player_name').notNull(),
  badgeTitle: text('badge_title').notNull(),
  packsOpened: integer('packs_opened').notNull(),
  moneyWasted: numeric('money_wasted', { precision: 10, scale: 2 }).notNull(),
  targetCard: text('target_card').notNull(),
  userUid: text('user_uid'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const appSettings = pgTable('app_settings', {
  key: text('key').primaryKey(),
  value: text('value').notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export type LeaderboardRow = typeof leaderboard.$inferSelect;
export type NewLeaderboardRow = typeof leaderboard.$inferInsert;
export type UserRow = typeof users.$inferSelect;
