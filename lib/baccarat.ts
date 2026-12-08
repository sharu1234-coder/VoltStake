export const BACCARAT_SUITS = [
  "spades",
  "hearts",
  "diamonds",
  "clubs",
] as const;

export type BaccaratSuit = (typeof BACCARAT_SUITS)[number];

export type BaccaratRank =
  | "A" | "2" | "3" | "4" | "5" | "6" | "7"
  | "8" | "9" | "10" | "J" | "Q" | "K";

export type BaccaratCard = {
  id: string;
  suit: BaccaratSuit;
  rank: BaccaratRank;
};

export type BaccaratOutcome = "player" | "banker" | "tie";

export type BaccaratRound = {
  playerCards: BaccaratCard[];
  bankerCards: BaccaratCard[];
  playerTotal: number;
  bankerTotal: number;
  outcome: BaccaratOutcome;
  isNatural: boolean;
  notes: string[];
  cardsDealt: number;
  remainingShoe: BaccaratCard[];
};

const CARD_RANKS: BaccaratRank[] = [
  "A", "2", "3", "4", "5", "6", "7",
  "8", "9", "10", "J", "Q", "K",
];

const DEFAULT_DECK_COUNT = 8;

function validateRandomSample(sample: number): void {
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("The random source must return a number in [0, 1).");
  }
}

export function getBaccaratCardValue(rank: BaccaratRank): number {
  if (rank === "A") return 1;
  if (rank === "10" || rank === "J" || rank === "Q" || rank === "K") {
    return 0;
  }
  return Number(rank);
}

export function getBaccaratHandTotal(cards: readonly BaccaratCard[]): number {
  const sum = cards.reduce(
    (total, card) => total + getBaccaratCardValue(card.rank),
    0,
  );

  return sum % 10;
}

export function isBaccaratNatural(total: number): boolean {
  return total === 8 || total === 9;
}

export function shouldPlayerDraw(total: number): boolean {
  if (!Number.isInteger(total) || total < 0 || total > 9) {
    throw new RangeError("Baccarat hand totals must be integers from 0 to 9.");
  }

  return total <= 5;
}

/**
 * playerThirdCardValue is null when Player stood on the initial two cards.
 * Otherwise it is the point value (0-9) of Player's third card.
 */
export function shouldBankerDraw(
  bankerTotal: number,
  playerThirdCardValue: number | null,
): boolean {
  if (!Number.isInteger(bankerTotal) || bankerTotal < 0 || bankerTotal > 9) {
    throw new RangeError("Banker totals must be integers from 0 to 9.");
  }

  if (
    playerThirdCardValue !== null &&
    (!Number.isInteger(playerThirdCardValue) ||
      playerThirdCardValue < 0 ||
      playerThirdCardValue > 9)
  ) {
    throw new RangeError("Player's third-card value must be null or an integer from 0 to 9.");
  }

  if (playerThirdCardValue === null) {
    return bankerTotal <= 5;
  }

  if (bankerTotal <= 2) return true;
  if (bankerTotal === 3) return playerThirdCardValue !== 8;
  if (bankerTotal === 4) return playerThirdCardValue >= 2 && playerThirdCardValue <= 7;
  if (bankerTotal === 5) return playerThirdCardValue >= 4 && playerThirdCardValue <= 7;
  if (bankerTotal === 6) return playerThirdCardValue === 6 || playerThirdCardValue === 7;

  return false;
}

export function createBaccaratShoe(
  random: () => number = Math.random,
  deckCount = DEFAULT_DECK_COUNT,
): BaccaratCard[] {
  if (!Number.isInteger(deckCount) || deckCount < 1) {
    throw new RangeError("Deck count must be a positive integer.");
  }

  const shoe: BaccaratCard[] = [];

  for (let deckIndex = 0; deckIndex < deckCount; deckIndex += 1) {
    for (const suit of BACCARAT_SUITS) {
      for (const rank of CARD_RANKS) {
        shoe.push({
          id: `${deckIndex}-${suit}-${rank}`,
          suit,
          rank,
        });
      }
    }
  }

  for (let index = shoe.length - 1; index > 0; index -= 1) {
    const sample = random();
    validateRandomSample(sample);

    const swapIndex = Math.floor(sample * (index + 1));
    [shoe[index], shoe[swapIndex]] = [shoe[swapIndex], shoe[index]];
  }

  return shoe;
}

export function dealBaccaratRound(
  shoe: readonly BaccaratCard[],
): BaccaratRound {
  let cursor = 0;

  function drawCard(): BaccaratCard {
    const card = shoe[cursor];

    if (!card) {
      throw new Error("The Baccarat shoe does not contain enough cards for this round.");
    }

    cursor += 1;
    return card;
  }

  // Standard Punto Banco dealing order:
  // Player, Banker, Player, Banker.
  const playerFirst = drawCard();
  const bankerFirst = drawCard();
  const playerSecond = drawCard();
  const bankerSecond = drawCard();

  const playerCards = [playerFirst, playerSecond];
  const bankerCards = [bankerFirst, bankerSecond];

  const initialPlayerTotal = getBaccaratHandTotal(playerCards);
  const initialBankerTotal = getBaccaratHandTotal(bankerCards);

  const isNatural =
    isBaccaratNatural(initialPlayerTotal) ||
    isBaccaratNatural(initialBankerTotal);

  const notes = [
    "Initial deal: Player and Banker each receive two cards.",
  ];

  if (!isNatural) {
    let playerThirdCardValue: number | null = null;

    if (shouldPlayerDraw(initialPlayerTotal)) {
      const playerThirdCard = drawCard();
      playerCards.push(playerThirdCard);
      playerThirdCardValue = getBaccaratCardValue(playerThirdCard.rank);

      notes.push(
        `Player draws on ${initialPlayerTotal}. The third card has a point value of ${playerThirdCardValue}.`,
      );
    } else {
      notes.push(
        `Player stands on ${initialPlayerTotal}. The Player hand does not draw on 6 or 7.`,
      );
    }

    const bankerMustDraw = shouldBankerDraw(
      initialBankerTotal,
      playerThirdCardValue,
    );

    if (bankerMustDraw) {
      const bankerThirdCard = drawCard();
      bankerCards.push(bankerThirdCard);

      notes.push(
        playerThirdCardValue === null
          ? `Banker draws on ${initialBankerTotal} because Player stood.`
          : `Banker draws on ${initialBankerTotal} after Player's third-card value of ${playerThirdCardValue}.`,
      );
    } else {
      notes.push(
        playerThirdCardValue === null
          ? `Banker stands on ${initialBankerTotal}.`
          : `Banker stands on ${initialBankerTotal} under the third-card table.`,
      );
    }
  } else {
    notes.push("Natural 8 or 9. No more cards are drawn.");
  }

  const playerTotal = getBaccaratHandTotal(playerCards);
  const bankerTotal = getBaccaratHandTotal(bankerCards);

  const outcome: BaccaratOutcome =
    playerTotal > bankerTotal
      ? "player"
      : bankerTotal > playerTotal
        ? "banker"
        : "tie";

  notes.push(
    `Final totals: Player ${playerTotal}, Banker ${bankerTotal}. Result: ${outcome.toUpperCase()}.`,
  );

  return {
    playerCards,
    bankerCards,
    playerTotal,
    bankerTotal,
    outcome,
    isNatural,
    notes,
    cardsDealt: cursor,
    remainingShoe: shoe.slice(cursor),
  };
}