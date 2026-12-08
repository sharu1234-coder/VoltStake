import { expect, test } from "@playwright/test";
import {
  createBaccaratShoe,
  dealBaccaratRound,
  getBaccaratCardValue,
  getBaccaratHandTotal,
  isBaccaratNatural,
  shouldBankerDraw,
  shouldPlayerDraw,
  type BaccaratCard,
  type BaccaratRank,
  type BaccaratSuit,
} from "@/lib/baccarat";

const baccaratCard = (
  rank: BaccaratRank,
  suit: BaccaratSuit,
  id: string,
): BaccaratCard => ({
  id,
  rank,
  suit,
});

test.describe("Baccarat rules engine", () => {
  test("uses standard baccarat card values", () => {
    expect(getBaccaratCardValue("A")).toBe(1);

    for (const rank of ["10", "J", "Q", "K"] as const) {
      expect(getBaccaratCardValue(rank)).toBe(0);
    }

    expect(getBaccaratCardValue("2")).toBe(2);
    expect(getBaccaratCardValue("9")).toBe(9);
  });

  test("calculates hand totals using modulo ten", () => {
    expect(
      getBaccaratHandTotal([
        baccaratCard("8", "spades", "eight"),
        baccaratCard("7", "hearts", "seven"),
      ]),
    ).toBe(5);

    expect(
      getBaccaratHandTotal([
        baccaratCard("K", "spades", "king"),
        baccaratCard("9", "hearts", "nine"),
      ]),
    ).toBe(9);
  });

  test("creates a unique eight-deck shoe with 416 cards", () => {
    const shoe = createBaccaratShoe(() => 0);

    expect(shoe).toHaveLength(416);
    expect(new Set(shoe.map((card) => card.id)).size).toBe(416);

    const rankCounts = new Map<string, number>();

    for (const card of shoe) {
      rankCounts.set(card.rank, (rankCounts.get(card.rank) ?? 0) + 1);
    }

    expect(rankCounts.size).toBe(13);

    for (const count of rankCounts.values()) {
      expect(count).toBe(32);
    }
  });

  test("validates shoe configuration and random samples", () => {
    expect(() => createBaccaratShoe(() => 0, 0)).toThrow(RangeError);
    expect(() => createBaccaratShoe(() => 0, 1.5)).toThrow(RangeError);
    expect(() => createBaccaratShoe(() => 1)).toThrow(RangeError);
    expect(() => createBaccaratShoe(() => -0.1)).toThrow(RangeError);
  });

  test("recognizes natural totals of eight and nine", () => {
    expect(isBaccaratNatural(8)).toBe(true);
    expect(isBaccaratNatural(9)).toBe(true);
    expect(isBaccaratNatural(7)).toBe(false);
    expect(isBaccaratNatural(0)).toBe(false);
  });

  test("Player draws on zero through five and stands on six or seven", () => {
    for (let total = 0; total <= 5; total += 1) {
      expect(shouldPlayerDraw(total)).toBe(true);
    }

    expect(shouldPlayerDraw(6)).toBe(false);
    expect(shouldPlayerDraw(7)).toBe(false);

    expect(() => shouldPlayerDraw(-1)).toThrow(RangeError);
    expect(() => shouldPlayerDraw(10)).toThrow(RangeError);
  });

  test("applies every Banker third-card rule", () => {
    const expectedDraws: Record<number, number[]> = {
      0: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      1: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      2: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
      3: [0, 1, 2, 3, 4, 5, 6, 7, 9],
      4: [2, 3, 4, 5, 6, 7],
      5: [4, 5, 6, 7],
      6: [6, 7],
      7: [],
    };

    for (let bankerTotal = 0; bankerTotal <= 7; bankerTotal += 1) {
      for (let playerThirdValue = 0; playerThirdValue <= 9; playerThirdValue += 1) {
        expect(
          shouldBankerDraw(bankerTotal, playerThirdValue),
        ).toBe(expectedDraws[bankerTotal].includes(playerThirdValue));
      }
    }
  });

  test("uses only the Banker total when Player stands", () => {
    for (let total = 0; total <= 5; total += 1) {
      expect(shouldBankerDraw(total, null)).toBe(true);
    }

    expect(shouldBankerDraw(6, null)).toBe(false);
    expect(shouldBankerDraw(7, null)).toBe(false);
  });

  test("rejects invalid Banker totals and third-card values", () => {
    expect(() => shouldBankerDraw(-1, 4)).toThrow(RangeError);
    expect(() => shouldBankerDraw(10, 4)).toThrow(RangeError);
    expect(() => shouldBankerDraw(4, -1)).toThrow(RangeError);
    expect(() => shouldBankerDraw(4, 10)).toThrow(RangeError);
  });

  test("stops when either initial hand is a natural", () => {
    const shoe = [
      baccaratCard("5", "spades", "p1"),
      baccaratCard("4", "spades", "b1"),
      baccaratCard("3", "hearts", "p2"),
      baccaratCard("5", "hearts", "b2"),
      baccaratCard("9", "clubs", "unused"),
      baccaratCard("8", "diamonds", "unused2"),
    ];

    const round = dealBaccaratRound(shoe);

    expect(round.playerTotal).toBe(8);
    expect(round.bankerTotal).toBe(9);
    expect(round.isNatural).toBe(true);
    expect(round.cardsDealt).toBe(4);
    expect(round.playerCards).toHaveLength(2);
    expect(round.bankerCards).toHaveLength(2);
    expect(round.outcome).toBe("banker");
    expect(round.notes.join(" ")).toContain(
      "Natural 8 or 9. No more cards are drawn.",
    );
  });

  test("deals third cards to both hands when their rules require it", () => {
    const shoe = [
      baccaratCard("2", "hearts", "p1"),
      baccaratCard("2", "spades", "b1"),
      baccaratCard("2", "diamonds", "p2"),
      baccaratCard("2", "clubs", "b2"),
      baccaratCard("6", "hearts", "p3"),
      baccaratCard("5", "spades", "b3"),
      baccaratCard("9", "clubs", "unused"),
    ];

    const round = dealBaccaratRound(shoe);

    expect(round.isNatural).toBe(false);
    expect(round.playerCards).toHaveLength(3);
    expect(round.bankerCards).toHaveLength(3);
    expect(round.playerTotal).toBe(0);
    expect(round.bankerTotal).toBe(9);
    expect(round.outcome).toBe("banker");
    expect(round.cardsDealt).toBe(6);
    expect(round.remainingShoe).toHaveLength(1);
  });

  test("keeps Banker standing on seven after Player draws", () => {
    const shoe = [
      baccaratCard("2", "hearts", "p1"),
      baccaratCard("4", "spades", "b1"),
      baccaratCard("3", "diamonds", "p2"),
      baccaratCard("3", "clubs", "b2"),
      baccaratCard("4", "hearts", "p3"),
      baccaratCard("9", "spades", "unused"),
    ];

    const round = dealBaccaratRound(shoe);

    expect(round.playerCards).toHaveLength(3);
    expect(round.bankerCards).toHaveLength(2);
    expect(round.playerTotal).toBe(9);
    expect(round.bankerTotal).toBe(7);
    expect(round.outcome).toBe("player");
    expect(round.cardsDealt).toBe(5);
  });

  test("Banker draws when Player stands and Banker has five or less", () => {
    const shoe = [
      baccaratCard("3", "hearts", "p1"),
      baccaratCard("2", "spades", "b1"),
      baccaratCard("4", "diamonds", "p2"),
      baccaratCard("3", "clubs", "b2"),
      baccaratCard("2", "hearts", "b3"),
    ];

    const round = dealBaccaratRound(shoe);

    expect(round.playerTotal).toBe(7);
    expect(round.playerCards).toHaveLength(2);
    expect(round.bankerCards).toHaveLength(3);
    expect(round.bankerTotal).toBe(7);
    expect(round.outcome).toBe("tie");
    expect(round.cardsDealt).toBe(5);
  });

  test("preserves the undealt shoe after a round", () => {
    const shoe = [
      baccaratCard("2", "hearts", "p1"),
      baccaratCard("4", "spades", "b1"),
      baccaratCard("3", "diamonds", "p2"),
      baccaratCard("3", "clubs", "b2"),
      baccaratCard("4", "hearts", "p3"),
      baccaratCard("9", "spades", "unused"),
      baccaratCard("8", "clubs", "unused2"),
    ];

    const round = dealBaccaratRound(shoe);

    expect(round.cardsDealt).toBe(5);
    expect(round.remainingShoe.map((card) => card.id)).toEqual([
      "unused",
      "unused2",
    ]);
  });

  test("rejects a shoe without enough cards for the initial deal", () => {
    const shortShoe = [
      baccaratCard("2", "hearts", "p1"),
      baccaratCard("3", "spades", "b1"),
      baccaratCard("4", "diamonds", "p2"),
    ];

    expect(() => dealBaccaratRound(shortShoe)).toThrow(
      /does not contain enough cards/,
    );
  });
});

test.describe("Baccarat practice simulator", () => {
  test("opens Baccarat from its game lobby card", async ({ page }) => {
    await page.goto("/games");

    await page.getByRole("link", {
      name: "Open Baccarat practice mode",
    }).click();

    await expect(page).toHaveURL(/\/games\/baccarat$/);

    await expect(
      page.getByRole("heading", { level: 1, name: /BACCARAT/i }),
    ).toBeVisible();
  });

  test("renders the Punto Banco table and free-play disclaimer", async ({ page }) => {
    await page.goto("/games/baccarat");

    await expect(page).toHaveTitle(/Baccarat Practice \| VoltStake/);

    await expect(
      page.getByRole("heading", { level: 1, name: /BACCARAT/i }),
    ).toBeVisible();

    await expect(page.getByText("NO WAGERS · NO PRIZES")).toBeVisible();
    await expect(page.getByText("PUNTO BANCO · EIGHT-DECK SHOE")).toBeVisible();

    await expect(
      page.getByText(/No real-money activity, wagers, deposits, withdrawals/),
    ).toBeVisible();

    await expect(
      page.getByRole("group", { name: "Player hand cards" }),
    ).toBeVisible();

    await expect(
      page.getByRole("group", { name: "Banker hand cards" }),
    ).toBeVisible();

    const stats = page.locator(".baccarat-stats-grid strong");

    await expect(stats.nth(0)).toHaveText("0");
    await expect(stats.nth(1)).toHaveText("0");
    await expect(stats.nth(5)).toHaveText("0%");
  });

  test("requires a prediction before dealing", async ({ page }) => {
    await page.goto("/games/baccarat");

    const dealButton = page.getByRole("button", {
      name: "Deal Practice Round",
    });

    await expect(dealButton).toBeDisabled();

    await page.getByRole("button", { name: "Predict player" }).click();

    await expect(dealButton).toBeEnabled();
  });

  test("allows Player, Banker and Tie predictions", async ({ page }) => {
    await page.goto("/games/baccarat");

    const options = page.getByRole("group", {
      name: "Baccarat prediction options",
    });

    for (const outcome of ["player", "banker", "tie"]) {
      const button = options.getByRole("button", {
        name: `Predict ${outcome}`,
      });

      await button.click();
      await expect(button).toHaveAttribute("aria-pressed", "true");
    }

    await expect(page.getByText("Selected prediction: TIE")).toBeVisible();
  });

  test("deals a round and updates statistics and history", async ({ page }) => {
    await page.goto("/games/baccarat");

    await page.getByRole("button", { name: "Predict player" }).click();
    await page.getByRole("button", { name: "Deal Practice Round" }).click();

    await expect(page.getByRole("status")).toContainText("Round 1 complete");

    const playerCards = page.getByRole("group", {
      name: "Player hand cards",
    }).locator(".baccarat-card");

    const bankerCards = page.getByRole("group", {
      name: "Banker hand cards",
    }).locator(".baccarat-card");

    const playerCount = await playerCards.count();
    const bankerCount = await bankerCards.count();

    expect(playerCount).toBeGreaterThanOrEqual(2);
    expect(playerCount).toBeLessThanOrEqual(3);
    expect(bankerCount).toBeGreaterThanOrEqual(2);
    expect(bankerCount).toBeLessThanOrEqual(3);

    const stats = page.locator(".baccarat-stats-grid strong");

    await expect(stats.nth(0)).toHaveText("1");
    await expect(stats.nth(1)).toHaveText(/^[01]$/);

    const outcomeCounts = [
      Number(await stats.nth(2).textContent()),
      Number(await stats.nth(3).textContent()),
      Number(await stats.nth(4).textContent()),
    ];

    expect(outcomeCounts.reduce((total, value) => total + value, 0)).toBe(1);

    await expect(page.locator(".baccarat-history-row")).toHaveCount(1);
    await expect(page.locator(".baccarat-explanation li").first()).toBeVisible();
  });

  test("records consecutive rounds in recent history", async ({ page }) => {
    await page.goto("/games/baccarat");

    await page.getByRole("button", { name: "Predict banker" }).click();
    await page.getByRole("button", { name: "Deal Practice Round" }).click();

    await expect(page.getByRole("status")).toContainText("Round 1 complete");

    await page.getByRole("button", {
      name: "Deal Next Practice Round",
    }).click();

    await expect(page.getByRole("status")).toContainText("Round 2 complete");
    await expect(page.locator(".baccarat-history-row")).toHaveCount(2);
    await expect(page.locator(".baccarat-stats-grid strong").nth(0)).toHaveText("2");
  });

  test("resets statistics, history and current round", async ({ page }) => {
    await page.goto("/games/baccarat");

    await page.getByRole("button", { name: "Predict tie" }).click();
    await page.getByRole("button", { name: "Deal Practice Round" }).click();

    await expect(page.getByRole("status")).toContainText("Round 1 complete");

    await page.getByRole("button", { name: "Reset session" }).click();

    const stats = page.locator(".baccarat-stats-grid strong");

    await expect(stats.nth(0)).toHaveText("0");
    await expect(stats.nth(1)).toHaveText("0");
    await expect(stats.nth(5)).toHaveText("0%");

    await expect(page.locator(".baccarat-history-row")).toHaveCount(0);
    await expect(page.getByText("READY FOR PRACTICE")).toBeVisible();
    await expect(page.getByText("Selected prediction: NONE")).toBeVisible();

    await expect(
      page.getByRole("button", { name: "Deal Practice Round" }),
    ).toBeDisabled();
  });

  test("returns to the game lobby", async ({ page }) => {
    await page.goto("/games/baccarat");

    await page.getByRole("link", {
      name: "Back to game lobby",
    }).click();

    await expect(page).toHaveURL(/\/games$/);

    await expect(
      page.getByRole("heading", { level: 1, name: /FIND YOUR NEXT FAVOURITE/i }),
    ).toBeVisible();
  });

  test("fits a mobile viewport without horizontal overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/games/baccarat");

    await expect(
      page.getByRole("heading", { level: 1, name: /BACCARAT/i }),
    ).toBeVisible();

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );

    expect(hasHorizontalOverflow).toBe(false);
  });
});