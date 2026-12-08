import { expect, test } from "@playwright/test";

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
    await expect(page.getByText("IN DEVELOPMENT", { exact: true })).toHaveCount(12);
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
