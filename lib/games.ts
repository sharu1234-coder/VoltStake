export const GAME_CATEGORIES = [
  "All Games",
  "Slots",
  "Table Games",
  "Card Games",
  "Dice Games",
  "Number Games",
] as const;

export type GameCategory = Exclude<(typeof GAME_CATEGORIES)[number], "All Games">;
export type GameIconName = "sparkles" | "spade" | "wheel" | "gem" | "trophy";
export type GameArtwork =
  | "reels"
  | "neon"
  | "felt"
  | "wheel"
  | "gold"
  | "cards"
  | "silver"
  | "royal"
  | "dice"
  | "craps"
  | "numbers"
  | "bingo";

export type GameEntry = {
  id: string;
  name: string;
  category: GameCategory;
  description: string;
  tags: string[];
  icon: GameIconName;
  artwork: GameArtwork;
  featured: boolean;
  href?: string;
};

export const GAME_CATALOG: GameEntry[] = [
  {
    id: "neon-reels",
    name: "Neon Reels",
    category: "Slots",
    description: "A vivid reel concept with original themes and a polished arcade feel.",
    tags: ["Reels", "Quick play", "Originals"],
    icon: "sparkles",
    artwork: "reels",
    featured: true,
  },
  {
    id: "golden-fortune",
    name: "Golden Fortune",
    category: "Slots",
    description: "A richly styled slot-inspired concept built around classic visual motifs.",
    tags: ["Reels", "Classic", "Originals"],
    icon: "gem",
    artwork: "gold",
    featured: true,
  },
  {
    id: "blackjack",
    name: "Blackjack",
    category: "Table Games",
    description: "A familiar card-table format focused on clear rules and thoughtful decisions.",
    tags: ["Classic", "Cards", "Strategy"],
    icon: "spade",
    artwork: "felt",
    featured: true,
    href: "/games/blackjack",
  },
  {
    id: "european-roulette",
    name: "European Roulette",
    category: "Table Games",
    description: "An elegant wheel concept with a clean, cinematic presentation.",
    tags: ["Wheel", "Classic", "Table"],
    icon: "wheel",
    artwork: "wheel",
    featured: true,
    href: "/games/roulette",
  },
  {
    id: "baccarat",
    name: "Baccarat",
    category: "Table Games",
    description: "A refined table-game concept with a calm, premium atmosphere.",
    tags: ["Classic", "Table", "Cards"],
    icon: "gem",
    artwork: "royal",
    featured: false,
    href: "/games/baccarat",
  },
  {
    id: "poker-room",
    name: "Poker Room",
    category: "Card Games",
    description: "A social poker-room concept designed around the cards and the community.",
    tags: ["Poker", "Multiplayer concept", "Cards"],
    icon: "spade",
    artwork: "cards",
    featured: true,
  },
  {
    id: "video-poker",
    name: "Video Poker",
    category: "Card Games",
    description: "A streamlined single-player card concept with crisp visual feedback.",
    tags: ["Poker", "Single player", "Cards"],
    icon: "spade",
    artwork: "silver",
    featured: false,
  },
  {
    id: "pai-gow-poker",
    name: "Pai Gow Poker",
    category: "Card Games",
    description: "A classic-inspired card format presented with a modern table design.",
    tags: ["Poker", "Table", "Cards"],
    icon: "gem",
    artwork: "neon",
    featured: false,
  },
  {
    id: "sic-bo",
    name: "Sic Bo",
    category: "Dice Games",
    description: "A traditional dice-game concept with clear, easy-to-follow presentation.",
    tags: ["Dice", "Classic", "Table"],
    icon: "trophy",
    artwork: "dice",
    featured: false,
    href: "/games/sic-bo",
  },
  {
    id: "craps",
    name: "Craps",
    category: "Dice Games",
    description: "A lively dice-table concept built around a familiar casino classic.",
    tags: ["Dice", "Table", "Classic"],
    icon: "trophy",
    artwork: "craps",
    featured: false,
  },
  {
    id: "keno",
    name: "Keno",
    category: "Number Games",
    description: "A clean number-selection concept with a calm, modern interface.",
    tags: ["Numbers", "Quick play", "Classic"],
    icon: "wheel",
    artwork: "numbers",
    featured: false,
  },
  {
    id: "bingo",
    name: "Bingo",
    category: "Number Games",
    description: "A friendly number-game concept designed for relaxed social sessions.",
    tags: ["Numbers", "Social", "Classic"],
    icon: "sparkles",
    artwork: "bingo",
    featured: false,
  },
];