export const CARD_SUITS = ["spades", "hearts", "diamonds", "clubs"] as const;
export type CardSuit = (typeof CARD_SUITS)[number];
export type CardRank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

export type PlayingCard = {
  id: string;
  suit: CardSuit;
  rank: CardRank;
};

export type RoundOutcome = "blackjack" | "player-win" | "dealer-win" | "push";
export type RoundPhase = "ready" | "player-turn" | "complete";

export type PracticeRound = {
  playerCards: PlayingCard[];
  dealerCards: PlayingCard[];
  deck: PlayingCard[];
  phase: RoundPhase;
  outcome: RoundOutcome | null;
};

const CARD_RANKS: CardRank[] = [
  "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K",
];

export function createDeck(): PlayingCard[] {
  return CARD_SUITS.flatMap((suit) =>
    CARD_RANKS.map((rank) => ({ id: `${rank}-${suit}`, suit, rank })),
  );
}

export function shuffleDeck(deck: PlayingCard[], random: () => number = Math.random): PlayingCard[] {
  const shuffled = [...deck];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

export function calculateHandValue(cards: PlayingCard[]): { total: number; isSoft: boolean } {
  let total = 0;
  let aceCount = 0;

  for (const card of cards) {
    if (card.rank === "A") {
      total += 1;
      aceCount += 1;
    } else if (["J", "Q", "K", "10"].includes(card.rank)) {
      total += 10;
    } else {
      total += Number(card.rank);
    }
  }

  let acesCountedAsEleven = 0;
  while (acesCountedAsEleven < aceCount && total + 10 <= 21) {
    total += 10;
    acesCountedAsEleven += 1;
  }

  return { total, isSoft: acesCountedAsEleven > 0 };
}

export function isNaturalBlackjack(cards: PlayingCard[]): boolean {
  return cards.length === 2 && calculateHandValue(cards).total === 21;
}

function drawCard(deck: PlayingCard[]): { card: PlayingCard; remaining: PlayingCard[] } {
  const remaining = [...deck];
  const card = remaining.pop();
  if (!card) {
    throw new Error("The practice deck is empty. Start a fresh hand to reshuffle.");
  }
  return { card, remaining };
}

function determineOutcome(playerCards: PlayingCard[], dealerCards: PlayingCard[]): RoundOutcome {
  const playerNatural = isNaturalBlackjack(playerCards);
  const dealerNatural = isNaturalBlackjack(dealerCards);
  if (playerNatural && dealerNatural) return "push";
  if (playerNatural) return "blackjack";
  if (dealerNatural) return "dealer-win";

  const playerTotal = calculateHandValue(playerCards).total;
  const dealerTotal = calculateHandValue(dealerCards).total;
  if (playerTotal > 21) return "dealer-win";
  if (dealerTotal > 21) return "player-win";
  if (playerTotal > dealerTotal) return "player-win";
  if (dealerTotal > playerTotal) return "dealer-win";
  return "push";
}

export function createEmptyRound(): PracticeRound {
  return {
    playerCards: [],
    dealerCards: [],
    deck: [],
    phase: "ready",
    outcome: null,
  };
}

export function dealPracticeRound(previousDeck: PlayingCard[] = []): PracticeRound {
  const shoe = previousDeck.length >= 15 ? [...previousDeck] : shuffleDeck(createDeck());
  let remaining = shoe;

  const playerFirst = drawCard(remaining);
  remaining = playerFirst.remaining;
  const dealerFirst = drawCard(remaining);
  remaining = dealerFirst.remaining;
  const playerSecond = drawCard(remaining);
  remaining = playerSecond.remaining;
  const dealerSecond = drawCard(remaining);
  remaining = dealerSecond.remaining;

  const playerCards = [playerFirst.card, playerSecond.card];
  const dealerCards = [dealerFirst.card, dealerSecond.card];
  const hasNatural = isNaturalBlackjack(playerCards) || isNaturalBlackjack(dealerCards);

  return {
    playerCards,
    dealerCards,
    deck: remaining,
    phase: hasNatural ? "complete" : "player-turn",
    outcome: hasNatural ? determineOutcome(playerCards, dealerCards) : null,
  };
}

export function hitPracticeRound(round: PracticeRound): PracticeRound {
  if (round.phase !== "player-turn") return round;

  const draw = drawCard(round.deck);
  const playerCards = [...round.playerCards, draw.card];
  const playerTotal = calculateHandValue(playerCards).total;

  if (playerTotal > 21) {
    return {
      ...round,
      playerCards,
      deck: draw.remaining,
      phase: "complete",
      outcome: "dealer-win",
    };
  }

  const updatedRound: PracticeRound = {
    ...round,
    playerCards,
    deck: draw.remaining,
  };

  // Reaching 21 automatically ends the player's turn.
  return playerTotal === 21
    ? standPracticeRound(updatedRound)
    : updatedRound;
}

export function standPracticeRound(round: PracticeRound): PracticeRound {
  if (round.phase !== "player-turn") return round;
  let dealerCards = [...round.dealerCards];
  let deck = [...round.deck];

  // This practice table uses S17: the dealer stands on every 17, including soft 17.
  while (calculateHandValue(dealerCards).total < 17) {
    const draw = drawCard(deck);
    dealerCards = [...dealerCards, draw.card];
    deck = draw.remaining;
  }

  return {
    ...round,
    dealerCards,
    deck,
    phase: "complete",
    outcome: determineOutcome(round.playerCards, dealerCards),
  };
}