import { expect, test } from "@playwright/test";
import {
  calculateHandValue,
  createDeck,
  hitPracticeRound,
  isNaturalBlackjack,
  standPracticeRound,
  type PlayingCard,
} from "@/lib/blackjack";

test.describe("VoltStake game lobby", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/games");
  });

  test("renders the lobby and all 12 development concepts", async ({ page }) => {
    await expect(page).toHaveURL(/\/games$/);
    await expect(page).toHaveTitle(/Game Lobby \| VoltStake/);
    await expect(
      page.getByRole("heading", { level: 1, name: /FIND YOUR NEXT FAVOURITE/i }),
    ).toBeVisible();
    await expect(page.locator("article.lobby-card")).toHaveCount(12);
    await expect(page.getByText("12 of 12 experiences")).toBeVisible();
    await expect(page.getByText("IN DEVELOPMENT", { exact: true })).toHaveCount(11);
    await expect(page.getByText("PRACTICE MODE", { exact: true })).toHaveCount(1);
    await expect(
      page.getByText("FREE SOCIAL PLAY · NO CASH VALUE", { exact: true }),
    ).toBeVisible();
  });

  test("searches by game name and searchable tags", async ({ page }) => {
    const search = page.getByRole("searchbox");

    await search.fill("Blackjack");
    await expect(page.locator("article.lobby-card")).toHaveCount(1);
    await expect(
      page.locator("article.lobby-card").getByRole("heading", { name: "Blackjack" }),
    ).toBeVisible();

    await search.fill("dice");
    await expect(page.locator("article.lobby-card")).toHaveCount(2);
    await expect(page.locator("article.lobby-card").getByRole("heading", { name: "Craps" })).toBeVisible();
    await expect(page.locator("article.lobby-card").getByRole("heading", { name: "Sic Bo" })).toBeVisible();
  });

  test("filters by category and shows the matching category count", async ({ page }) => {
    const categoryGroup = page.getByRole("group", { name: "Filter by game category" });
    await categoryGroup.getByRole("button", { name: /^Slots/ }).click();

    await expect(page.locator("article.lobby-card")).toHaveCount(2);
    await expect(page.getByRole("heading", { level: 3, name: "Golden Fortune" })).toBeVisible();
    await expect(page.getByRole("heading", { level: 3, name: "Neon Reels" })).toBeVisible();
    await expect(page.getByText("2 of 12 experiences")).toBeVisible();
  });

  test("sorts the catalogue alphabetically in both directions", async ({ page }) => {
    const sort = page.getByLabel("Sort by");

    await sort.selectOption("az");
    let names = await page.locator(".lobby-card-heading h3").allTextContents();
    expect(names[0]).toBe("Baccarat");
    expect(names[names.length - 1]).toBe("Video Poker");

    await sort.selectOption("za");
    names = await page.locator(".lobby-card-heading h3").allTextContents();
    expect(names[0]).toBe("Video Poker");
    expect(names[names.length - 1]).toBe("Baccarat");
  });

  test("adds and removes a favorite and filters the catalogue to favorites", async ({ page }) => {
    await page.getByRole("button", { name: "Add Blackjack to favorites" }).click();
    await expect(
      page.getByRole("button", { name: "Remove Blackjack from favorites" }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("button", { name: /Favorites/ }).click();
    await expect(page.locator("article.lobby-card")).toHaveCount(1);
    await expect(page.getByRole("heading", { level: 3, name: "Blackjack" })).toBeVisible();

    await page.getByRole("button", { name: "Remove Blackjack from favorites" }).click();
    await expect(page.getByRole("heading", { name: "Your favorites start here." })).toBeVisible();
  });

  test("keeps favorites in the current page session only", async ({ page }) => {
    await page.getByRole("button", { name: "Add Blackjack to favorites" }).click();
    await expect(page.locator(".lobby-favorites-filter span")).toHaveText("1");

    await page.reload();

    await expect(page.locator(".lobby-favorites-filter span")).toHaveText("0");
    await expect(
      page.getByRole("button", { name: "Add Blackjack to favorites" }),
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("shows an empty state and restores the catalogue with Clear filters", async ({ page }) => {
    await page.getByRole("searchbox").fill("no-such-voltstake-game");
    await expect(page.getByRole("heading", { name: "No games found." })).toBeVisible();
    await expect(page.locator("article.lobby-card")).toHaveCount(0);

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page.locator("article.lobby-card")).toHaveCount(12);
    await expect(page.getByRole("searchbox")).toHaveValue("");
  });

  test("does not overflow horizontally on a mobile viewport", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();

    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});

test("homepage navigation opens the dedicated game lobby", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Explore all games" }).click();

  await expect(page).toHaveURL(/\/games$/);
  await expect(
    page.getByRole("heading", { level: 1, name: /FIND YOUR NEXT FAVOURITE/i }),
  ).toBeVisible();
});
test.describe("Blackjack practice simulator", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/games/blackjack");
  });

  test("opens the Blackjack practice route from its lobby card", async ({ page }) => {
    await page.goto("/games");
    await page.getByRole("link", { name: "Open Blackjack practice mode" }).click();
    await expect(page).toHaveURL(/\/games\/blackjack$/);
    await expect(page.getByRole("heading", { level: 1, name: /BLACKJACK PRACTICE/i })).toBeVisible();
  });

  test("renders a clear no-stakes practice table and rules", async ({ page }) => {
    await expect(page).toHaveTitle(/Blackjack Practice \| VoltStake/);
    await expect(page.getByRole("heading", { level: 1, name: /BLACKJACK PRACTICE/i })).toBeVisible();
    await expect(page.getByText("NO STAKES · NO PRIZES")).toBeVisible();
    await expect(page.getByText(/There are no wagers, balances, purchasable credits/)).toBeVisible();
    await expect(page.getByRole("heading", { name: "Card values" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Deal Practice Hand" })).toBeVisible();
  });

  test("deals two cards to the player and dealer", async ({ page }) => {
    await page.getByRole("button", { name: "Deal Practice Hand" }).click();
    await expect(page.getByRole("group", { name: "Your hand" }).locator(".blackjack-card")).toHaveCount(2);
    await expect(page.getByRole("group", { name: "Dealer hand" }).locator(".blackjack-card")).toHaveCount(2);
    await expect(page.getByRole("status")).toBeVisible();
  });

  test("Hit draws one additional card during the player turn", async ({ page }) => {
    await dealUntilPlayerTurn(page);
    const playerHand = page.getByRole("group", { name: "Your hand" }).locator(".blackjack-card");
    const before = await playerHand.count();
    await page.getByRole("button", { name: "Hit" }).click();
    await expect(playerHand).toHaveCount(before + 1);
  });

  test("Stand reveals the dealer card and completes the hand", async ({ page }) => {
    await dealUntilPlayerTurn(page);
    await expect(page.getByRole("img", { name: "Dealer face-down card" })).toHaveCount(1);
    await page.getByRole("button", { name: "Stand" }).click();
    await expect(page.getByRole("button", { name: "New Practice Hand" })).toBeVisible();
    await expect(page.getByRole("img", { name: "Dealer face-down card" })).toHaveCount(0);
  });

  test("allows another practice hand after a round is complete", async ({ page }) => {
    await dealUntilPlayerTurn(page);
    await page.getByRole("button", { name: "Stand" }).click();
    await page.getByRole("button", { name: "New Practice Hand" }).click();
    await expect(page.getByRole("group", { name: "Your hand" }).locator(".blackjack-card")).toHaveCount(2);
    await expect(page.getByRole("group", { name: "Dealer hand" }).locator(".blackjack-card")).toHaveCount(2);
  });

  test("updates the session hand count after a completed practice hand", async ({ page }) => {
    await dealUntilPlayerTurn(page);
    const handsPlayed = page.getByRole("region", { name: "Practice session statistics" })
      .locator(".blackjack-stats-grid strong")
      .first();
    const before = Number(await handsPlayed.textContent());
    await page.getByRole("button", { name: "Stand" }).click();
    await expect(handsPlayed).toHaveText(String(before + 1));
  });

  test("returns to the game lobby", async ({ page }) => {
    await page.getByRole("link", { name: "Back to game lobby" }).click();
    await expect(page).toHaveURL(/\/games$/);
    await expect(page.getByRole("heading", { level: 1, name: /FIND YOUR NEXT FAVOURITE/i })).toBeVisible();
  });

  test("fits a narrow mobile viewport without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasHorizontalOverflow).toBe(false);
  });
});

test.describe("Blackjack rules engine", () => {
  const card = (rank: PlayingCard["rank"], suit: PlayingCard["suit"]): PlayingCard => ({
    id: `${rank}-${suit}`,
    rank,
    suit,
  });

  test("creates a standard 52-card deck with unique cards", () => {
    const deck = createDeck();
    expect(deck).toHaveLength(52);
    expect(new Set(deck.map((entry) => entry.id)).size).toBe(52);
  });

  test("counts an Ace as 11 when safe and as 1 when needed", () => {
    const ace = card("A", "spades");
    const nine = card("9", "hearts");
    const five = card("5", "clubs");
    expect(calculateHandValue([ace, nine])).toEqual({ total: 20, isSoft: true });
    expect(calculateHandValue([ace, nine, five])).toEqual({ total: 15, isSoft: false });
  });

  test("recognizes a natural blackjack and values face cards as ten", () => {
    expect(isNaturalBlackjack([card("A", "spades"), card("K", "clubs")])).toBe(true);
    expect(calculateHandValue([card("Q", "hearts"), card("J", "diamonds")])).toEqual({
      total: 20,
      isSoft: false,
    });
  });

  test("automatically completes the hand when a hit reaches 21", () => {
    const round = {
      playerCards: [card("10", "spades"), card("5", "hearts")],
      dealerCards: [card("10", "clubs"), card("6", "diamonds")],
      deck: [card("2", "clubs"), card("6", "hearts")],
      phase: "player-turn" as const,
      outcome: null,
    };

    const result = hitPracticeRound(round);

    expect(calculateHandValue(result.playerCards).total).toBe(21);
    expect(result.phase).toBe("complete");
    expect(calculateHandValue(result.dealerCards).total).toBe(18);
    expect(result.outcome).toBe("player-win");
  });
  test("dealer draws below 17 and stands on soft 17", () => {
    const playerCards = [card("10", "spades"), card("8", "clubs")];
    const dealerCards = [card("5", "hearts"), card("5", "diamonds")];
    const hitToSeventeen = standPracticeRound({
      playerCards,
      dealerCards,
      deck: [card("7", "clubs")],
      phase: "player-turn",
      outcome: null,
    });
    expect(hitToSeventeen.dealerCards).toHaveLength(3);
    expect(calculateHandValue(hitToSeventeen.dealerCards).total).toBe(17);

    const softSeventeen = standPracticeRound({
      playerCards,
      dealerCards: [card("A", "hearts"), card("6", "spades")],
      deck: [card("2", "clubs")],
      phase: "player-turn",
      outcome: null,
    });
    expect(softSeventeen.dealerCards).toHaveLength(2);
    expect(calculateHandValue(softSeventeen.dealerCards)).toEqual({ total: 17, isSoft: true });
  });
});

async function dealUntilPlayerTurn(page: import("@playwright/test").Page) {
  await page.getByRole("button", { name: "Deal Practice Hand" }).click();
  for (let attempt = 0; attempt < 16; attempt += 1) {
    if (await page.getByRole("button", { name: "Hit" }).isVisible()) return;
    await page.getByRole("button", { name: "New Practice Hand" }).click();
  }
  throw new Error("Could not obtain a non-natural practice hand after 16 shuffled attempts.");
}
