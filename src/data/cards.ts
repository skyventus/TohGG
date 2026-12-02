import { BulkCard, ChaseCard, FloorTrollCard, OripaPack } from '../types/game';

export const PLAYMAT_BG_URL = '/src/assets/images/break_table_mat_1796145808736.jpg';

export const SWOLEZWOLE_PARODY_CARD: ChaseCard = {
  id: 'parody-swolezwole-gx',
  name: 'Swole-zwole GX',
  setName: 'TohGG Crimson Flex',
  rarity: 'Ultra Pain GX',
  hp: '999 HP',
  fallbackArtUrl: '/src/assets/images/parody_swolezwole_1796145803280.jpg',
  marketValue: 0.88,
  accentFrom: '#B91C1C',
  accentTo: '#F59E0B',
  isParody: true,
  parodyId: 'swolezwole-gx',
  abilityName: 'Wallet Drain',
  abilityText: 'Intimidates your bank account. Does 0 damage.',
  flavorText: 'Your dream chase card kena kicked off screen. Deal with these biceps lah.',
};

export const FALLBACK_CHASE_CARDS: ChaseCard[] = [
  SWOLEZWOLE_PARODY_CARD,
  {
    id: 'swsh7-215',
    name: 'Umbreon VMAX',
    setName: 'Evolving Skies (Moonbreon)',
    rarity: 'Secret Alt Art',
    hp: '310 HP',
    imageUrl: 'https://images.pokemontcg.io/swsh7/215_hires.png',
    fallbackArtUrl: '/src/assets/images/fallback_moonbreon_1796145805229.jpg',
    marketValue: 2488.0,
    accentFrom: '#1E293B',
    accentTo: '#F5B700',
  },
  {
    id: 'base1-4',
    name: 'Base Set Charizard',
    setName: 'Base Set 1999 · 1st Ed Holo',
    rarity: 'Vintage Grail Holo',
    hp: '120 HP',
    imageUrl: 'https://images.pokemontcg.io/base1/4_hires.png',
    fallbackArtUrl: '/src/assets/images/fallback_charizard_1796145805720.jpg',
    marketValue: 4888.0,
    accentFrom: '#991B1B',
    accentTo: '#F97316',
  },
  {
    id: 'sv4pt5-232',
    name: 'Bubble Mew ex',
    setName: 'Paldean Fates · SIR',
    rarity: 'Special Illustration Rare',
    hp: '180 HP',
    imageUrl: 'https://images.pokemontcg.io/sv4pt5/232_hires.png',
    fallbackArtUrl: '/src/assets/images/fallback_bubble_mew_1796145808105.jpg',
    marketValue: 788.0,
    accentFrom: '#0E7490',
    accentTo: '#EC4899',
  },
  {
    id: 'promo-illustrator',
    name: 'Pikachu Illustrator',
    setName: 'CoroCoro 1998 Promo',
    rarity: 'Mythic Trophy Card',
    hp: '50 HP',
    imageUrl: 'https://images.pokemontcg.io/basep/1_hires.png',
    marketValue: 88888.0,
    accentFrom: '#A16207',
    accentTo: '#FDE047',
  },
  {
    id: 'sv2-203',
    name: 'Magikarp',
    setName: 'Paldea Evolved · IR',
    rarity: 'Illustration Rare',
    hp: '30 HP',
    imageUrl: 'https://images.pokemontcg.io/sv2/203_hires.png',
    marketValue: 328.0,
    accentFrom: '#C2410C',
    accentTo: '#0284C7',
  },
  {
    id: 'sm4-104',
    name: 'Buzzwole GX',
    setName: 'Crimson Invasion · Full Art',
    rarity: 'Ultra Rare GX',
    hp: '190 HP',
    imageUrl: 'https://images.pokemontcg.io/sm4/104_hires.png',
    fallbackArtUrl: '/src/assets/images/parody_swolezwole_1796145803280.jpg',
    marketValue: 28.8,
    accentFrom: '#9F1239',
    accentTo: '#FB7185',
  },
  {
    id: 'swsh12pt5gg-GG29',
    name: 'Bidoof',
    setName: 'Crown Zenith · Galarian Gallery',
    rarity: 'Meme Lord Rare',
    hp: '60 HP',
    imageUrl: 'https://images.pokemontcg.io/swsh12pt5gg/GG29_hires.png',
    marketValue: 8.88,
    accentFrom: '#78350F',
    accentTo: '#D97706',
  },
  {
    id: 'swsh12-186',
    name: 'Lugia V',
    setName: 'Silver Tempest · Alt Art',
    rarity: 'Ultra Rare Alt',
    hp: '220 HP',
    imageUrl: 'https://images.pokemontcg.io/swsh12/186_hires.png',
    marketValue: 520.0,
    accentFrom: '#1E3A8A',
    accentTo: '#38BDF8',
  },
  {
    id: 'swsh11-186',
    name: 'Giratina V',
    setName: 'Lost Origin · Alt Art',
    rarity: 'Ultra Rare Alt',
    hp: '220 HP',
    imageUrl: 'https://images.pokemontcg.io/swsh11/186_hires.png',
    marketValue: 890.0,
    accentFrom: '#581C87',
    accentTo: '#F59E0B',
  },
  {
    id: 'swsh7-218',
    name: 'Rayquaza VMAX',
    setName: 'Evolving Skies · Alt Art',
    rarity: 'Secret Alt Art',
    hp: '320 HP',
    imageUrl: 'https://images.pokemontcg.io/swsh7/218_hires.png',
    marketValue: 1188.0,
    accentFrom: '#065F46',
    accentTo: '#34D399',
  },
];

export const FLOOR_TROLL_CARDS: FloorTrollCard[] = [
  {
    id: 'floor-reverse-energy',
    name: 'Reverse Holo Basic Energy',
    subtitle: 'Shiny Cardboard · Zero Demand',
    rarity: 'FAKE-OUT FLOOR',
    value: 0.1,
    roastLine: 'Rainbow shimmer for WHAT?! Confirm plus chop bulk bin material.',
    imageUrl: 'https://images.pokemontcg.io/base1/100_hires.png',
    artUrl: '/src/assets/images/energy_lightning_1796163195969.jpg',
    tagLabel: 'SHINY TRASH',
  },
  {
    id: 'floor-resealed-receipt',
    name: 'Resealed Pack Receipt',
    subtitle: 'Carousell "Unweighed Trust Me Bro"',
    rarity: 'FAKE-OUT FLOOR',
    value: 0.0,
    roastLine: 'Top seam got hot glue gun smell sia. No refund, no exchange.',
    tagLabel: 'KENNA SCAMMED',
  },
  {
    id: 'floor-creased-weedle',
    name: 'TOH 1.5 Creased Weedle',
    subtitle: 'Authentic Slabbed Fold-Line Edition',
    rarity: 'FAKE-OUT FLOOR',
    value: 0.05,
    roastLine: 'Population 1 because nobody else dared to grade this tragedy.',
    artUrl: '/src/assets/images/parody_creased_weedle_1796145804552.jpg',
    tagLabel: 'TOH 1.5 SLAB',
  },
  {
    id: 'floor-penny-sleeve',
    name: '1x Used Penny Sleeve',
    subtitle: 'Cloudy Vintage · Pre-Loved at Sim Lim',
    rarity: 'FAKE-OUT FLOOR',
    value: 0.01,
    roastLine: 'Got thumbprint from previous owner who also never hit.',
    tagLabel: 'PRE-LOVED SLEEVE',
  },
];

const BULK_TEMPLATES: Array<{
  name: string;
  setLine: string;
  value: number;
  roastLine: string;
  element: BulkCard['element'];
  imageUrl: string;
  fallbackArtUrl?: string;
}> = [
  {
    name: 'Non-Holo Caterpie',
    setLine: 'Common Bulk · 001/198',
    value: 0.02,
    roastLine: 'Wah lau eh, another caterpillar for the shoebox.',
    element: 'grass',
    imageUrl: 'https://images.pokemontcg.io/base1/45_hires.png',
  },
  {
    name: 'Off-Center Metapod',
    setLine: 'Common Bulk · 90/10 Borders',
    value: 0.03,
    roastLine: 'Even Metapod used Harden on your luck.',
    element: 'grass',
    imageUrl: 'https://images.pokemontcg.io/base1/54_hires.png',
  },
  {
    name: 'Curved Water Energy',
    setLine: 'Pringles Edition · Basic Energy',
    value: 0.01,
    roastLine: 'So warped it can surf across East Coast Park.',
    element: 'water',
    imageUrl: 'https://images.pokemontcg.io/base1/102_hires.png',
    fallbackArtUrl: '/src/assets/images/energy_water_1796163195031.jpg',
  },
  {
    name: 'Common Bidoof',
    setLine: 'Common Bulk · 111/172',
    value: 0.05,
    roastLine: 'At least Bidoof still believes in you lah.',
    element: 'colorless',
    imageUrl: 'https://images.pokemontcg.io/swsh9/120_hires.png',
  },
  {
    name: 'Non-Holo Zubat',
    setLine: 'Common Bulk · Cave Tax',
    value: 0.02,
    roastLine: 'Mt. Moon flashbacks intensifying.',
    element: 'psychic',
    imageUrl: 'https://images.pokemontcg.io/base3/57_hires.png',
  },
  {
    name: 'Basic Fire Energy',
    setLine: 'Starter Deck Leftover',
    value: 0.01,
    roastLine: 'Matches how fast your PayNow balance is burning.',
    element: 'fire',
    imageUrl: 'https://images.pokemontcg.io/base1/98_hires.png',
    fallbackArtUrl: '/src/assets/images/energy_fire_1796163195630.jpg',
  },
  {
    name: 'Trainer: Potion',
    setLine: 'Uncommon · Heals 30 Emotional HP',
    value: 0.04,
    roastLine: 'Cannot heal this level of financial damage.',
    element: 'colorless',
    imageUrl: 'https://images.pokemontcg.io/base1/94_hires.png',
  },
  {
    name: 'Bulk Yungoos',
    setLine: 'Common · Nobody Asked',
    value: 0.02,
    roastLine: 'Not even the card shop uncle wants this for $0.01.',
    element: 'colorless',
    imageUrl: 'https://images.pokemontcg.io/sm1/109_hires.png',
  },
  {
    name: 'Slightly Scuffed Rattata',
    setLine: 'Common · Edge Whitening',
    value: 0.02,
    roastLine: 'Top percentage of disappointment.',
    element: 'colorless',
    imageUrl: 'https://images.pokemontcg.io/base1/61_hires.png',
  },
  {
    name: 'Basic Lightning Energy',
    setLine: 'Bulk Stack Filler',
    value: 0.01,
    roastLine: 'Shocking pull. Literally zero dollars.',
    element: 'lightning',
    imageUrl: 'https://images.pokemontcg.io/base1/100_hires.png',
    fallbackArtUrl: '/src/assets/images/energy_lightning_1796163195969.jpg',
  },
  {
    name: 'Non-Holo Geodude',
    setLine: 'Common · Heavy Pack Bait',
    value: 0.03,
    roastLine: 'Weighed the pack and still pulled a literal rock.',
    element: 'fighting',
    imageUrl: 'https://images.pokemontcg.io/base3/47_hires.png',
  },
  {
    name: 'Common Magikarp (Dud)',
    setLine: 'Common · Splash Does Nothing',
    value: 0.04,
    roastLine: 'Wrong Magikarp bro. Try again.',
    element: 'water',
    imageUrl: 'https://images.pokemontcg.io/base1/35_hires.png',
  },
  {
    name: 'Trainer: Switch',
    setLine: 'Uncommon · Bulk Staple',
    value: 0.05,
    roastLine: 'Time to switch hobby to stamps or fishing.',
    element: 'colorless',
    imageUrl: 'https://images.pokemontcg.io/base1/95_hires.png',
  },
  {
    name: 'Non-Holo Spinarak',
    setLine: 'Common · Filler Card',
    value: 0.02,
    roastLine: 'Caught in a web of bad Oripa decisions.',
    element: 'grass',
    imageUrl: 'https://images.pokemontcg.io/neo1/75_hires.png',
  },
  {
    name: 'Basic Fighting Energy',
    setLine: 'Bulk Brick · 006',
    value: 0.01,
    roastLine: 'Fighting for your life in this pool sia.',
    element: 'fighting',
    imageUrl: 'https://images.pokemontcg.io/base1/97_hires.png',
    fallbackArtUrl: '/src/assets/images/energy_fighting_1796163197382.jpg',
  },
];

export const COPIUM_EXCUSES: string[] = [
  'Clearing out the bad RNG for the next pack.',
  'The centering on this common Bidoof is actually clean.',
  'Next pack confirm plus chop got hit, I can feel the weight.',
  'Sponsoring local card shops is my civic duty in Singapore.',
  'Actually I collect non-holo bulk for the minimalist artwork lah.',
  'Statistically my odds just went up by 1.8%. Basic math bro.',
  'My Black Hand is just warming up, wait till Pack 40.',
  'Technically I saved money by not buying a whole sealed case.',
  'If I stop now the next guy will snipe my grail on Pack #1.',
  'This warped Water Energy has vintage character.',
  'Just treating this as entertainment expense like watching IMAX.',
  'Uncle at the shop said this batch is super hot today.',
  'Cannot end on a dud, need one more pack for closure.',
  'Once I pull the chase I will immediately break even (copium).',
  'At least got dopamine rush for 1.5 seconds per rip.',
  'I am building a master set of Basic Fighting Energy anyway.',
];

export const VIP_BADGE_TITLES: string[] = [
  'Black Hand King',
  'Buzzwole Magnet',
  'Sponsoring Local Card Shops',
  'Reverse Holo Collector',
];

function fisherYatesShuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function buildSixtyPackPool(targetCard: ChaseCard): OripaPack[] {
  const contents: Array<Pick<OripaPack, 'tier' | 'chaseCard' | 'floorCard' | 'bulkCard'>> = [];

  // 1x Winning Target Card
  contents.push({
    tier: 'CHASE',
    chaseCard: targetCard,
  });

  // 4x Fake-Out Floor Troll Cards
  for (const floorCard of FLOOR_TROLL_CARDS) {
    contents.push({
      tier: 'FLOOR_TROLL',
      floorCard,
    });
  }

  // 55x Common Bulk / Energy Duds
  for (let i = 0; i < 55; i++) {
    const template = BULK_TEMPLATES[i % BULK_TEMPLATES.length];
    contents.push({
      tier: 'BULK',
      bulkCard: {
        id: `bulk-${i + 1}`,
        name: template.name,
        setLine: template.setLine,
        value: template.value,
        roastLine: template.roastLine,
        element: template.element,
        imageUrl: template.imageUrl,
        fallbackArtUrl: template.fallbackArtUrl,
      },
    });
  }

  const shuffled = fisherYatesShuffle(contents);

  return shuffled.map((item, idx) => ({
    ...item,
    packNumber: idx + 1,
    opened: false,
    foilVariant: idx % 4,
    // Scattered organic coordinates for Chaotic Messy Pile
    pileX: Math.round((Math.random() * 72 - 36) * 10) / 10,
    pileY: Math.round((Math.random() * 62 - 31) * 10) / 10,
    pileRotate: Math.round((Math.random() * 58 - 29) * 10) / 10,
    pileZ: idx + 1,
  }));
}
