export type GamePhase =
  | 'SETUP'
  | 'TROLL_HIJACK'
  | 'SPOTLIGHT'
  | 'SHUFFLING'
  | 'PLAYING'
  | 'VICTORY';

export type ViewMode = 'grid' | 'pile';

export type PackTier = 'CHASE' | 'FLOOR_TROLL' | 'BULK';

export type ParodyCardId =
  | 'swolezwole-gx'
  | 'floor-reverse-energy'
  | 'floor-resealed-receipt'
  | 'floor-creased-weedle'
  | 'floor-penny-sleeve';

export interface ChaseCard {
  id: string;
  name: string;
  setName: string;
  rarity: string;
  hp?: string;
  imageUrl?: string;
  fallbackArtUrl?: string;
  marketValue: number;
  accentFrom?: string;
  accentTo?: string;
  isParody?: boolean;
  parodyId?: ParodyCardId;
  abilityName?: string;
  abilityText?: string;
  flavorText?: string;
}

export interface FloorTrollCard {
  id: ParodyCardId;
  name: string;
  subtitle: string;
  rarity: string;
  value: number;
  roastLine: string;
  imageUrl?: string;
  artUrl?: string;
  tagLabel: string;
}

export interface BulkCard {
  id: string;
  name: string;
  setLine: string;
  value: number;
  roastLine: string;
  element: 'fire' | 'water' | 'grass' | 'lightning' | 'psychic' | 'colorless' | 'fighting';
  imageUrl?: string;
  fallbackArtUrl?: string;
}

export interface OripaPack {
  packNumber: number; // 1 to 60
  tier: PackTier;
  opened: boolean;
  openedOrder?: number;
  paidPrice?: number;
  foilVariant: number; // 0..3 visual foil stripe tint
  // Deterministic initial messy pile placement
  pileX: number; // percent -40..40
  pileY: number; // percent -34..34
  pileRotate: number; // deg -32..32
  pileZ: number;
  chaseCard?: ChaseCard;
  floorCard?: FloorTrollCard;
  bulkCard?: BulkCard;
}

export interface LeaderboardEntry {
  id: string;
  player_name: string;
  badge_title: string;
  packs_opened: number;
  money_wasted: string;
  target_card: string;
  created_at: string;
}

export interface RunStats {
  packsOpened: number;
  moneySpent: number;
  pullValue: number;
  roiPercent: number;
  floorTrollsHit: number;
  worstDryStreak: number;
  hotPoolTriggered: boolean;
  wasBuzzwoleHijacked: boolean;
  originalCardName?: string;
}
