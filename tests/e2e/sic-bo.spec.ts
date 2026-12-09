import { expect, test } from "@playwright/test";

import {
  SIC_BO_FACES,
  describeSicBoPrediction,
  evaluateSicBoPrediction,
  getSicBoTotal,
  isSicBoTriple,
  rollSicBo,
  type SicBoDice,
  type SicBoPrediction,
} from "@/lib/sic-bo";

function randomFrom(...samples: number[]) {
  let cursor = 0;

  return () => {
    const value = samples[cursor];

    if (value === undefined) {
      throw new Error("Unexpected random sample request.");
    }

    cursor += 1;
    return value;
  };
}

test.describe("Sic Bo rules engine", () => {
  test("defines six valid die faces", () => {
    expect(SIC_BO_FACES).toEqual([1, 2, 3, 4, 5, 6]);
  });

  test("generates three dice using an injected random source", () => {
    const result = rollSicBo(randomFrom(0, 0.5, 0.999999));

    expect(result.dice).toEqual([1, 4, 6]);
    expect(result.total).toBe(11);
    expect(result.isTriple).toBe(false);
  });

  test("generates the lowest possible triple", () => {
    const result = rollSicBo(randomFrom(0, 0, 0));

    expect(result.dice).toEqual([1, 1, 1]);
    expect(result.total).toBe(3);
    expect(result.isTriple).toBe(true);
  });

  test("generates the highest possible triple", () => {
    const result = rollSicBo(
      randomFrom(
        1 - Number.EPSILON,
        1 - Number.EPSILON,
        1 - Number.EPSILON,
      ),
    );

    expect(result.dice).toEqual([6, 6, 6]);
    expect(result.total).toBe(18);
    expect(result.isTriple).toBe(true);
  });

  test("rejects invalid random samples", () => {
    for (const invalid of [1, -0.01, NaN, Infinity, -Infinity]) {
      expect(() => rollSicBo(() => invalid)).toThrow(RangeError);
    }
  });

  test("calculates totals correctly", () => {
    expect(getSicBoTotal([1, 1, 1])).toBe(3);
    expect(getSicBoTotal([1, 2, 3])).toBe(6);
    expect(getSicBoTotal([4, 5, 6])).toBe(15);
    expect(getSicBoTotal([6, 6, 6])).toBe(18);
  });

  test("recognizes only three matching faces as a triple", () => {
    expect(isSicBoTriple([1, 1, 1])).toBe(true);
    expect(isSicBoTriple([6, 6, 6])).toBe(true);
    expect(isSicBoTriple([1, 1, 2])).toBe(false);
    expect(isSicBoTriple([2, 3, 2])).toBe(false);
  });

  test("rejects invalid dice input", () => {
    expect(() => getSicBoTotal([1, 2])).toThrow(RangeError);
    expect(() => getSicBoTotal([1, 2, 3, 4])).toThrow(RangeError);
    expect(() => getSicBoTotal([0, 2, 3])).toThrow(RangeError);
    expect(() => getSicBoTotal([1, 2, 7])).toThrow(RangeError);
    expect(() => getSicBoTotal([1, 2, 2.5])).toThrow(RangeError);
    expect(() => isSicBoTriple([1, NaN, 1])).toThrow(RangeError);
  });

  test("Small wins on non-triple totals from four through ten", () => {
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [1, 1, 2])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [1, 2, 3])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [2, 3, 5])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [2, 4, 4])).toBe(true);

    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [2, 2, 2])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [3, 3, 3])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [4, 4, 4])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "small" }, [4, 5, 6])).toBe(false);
  });

  test("Big wins on non-triple totals from eleven through seventeen", () => {
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [1, 4, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [3, 4, 5])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [5, 6, 6])).toBe(true);

    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [4, 4, 4])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [5, 5, 5])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [6, 6, 6])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "size", value: "big" }, [1, 2, 3])).toBe(false);
  });

  test("Odd and Even predictions exclude all triples", () => {
    expect(evaluateSicBoPrediction({ kind: "parity", value: "odd" }, [1, 2, 4])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "parity", value: "even" }, [1, 2, 3])).toBe(true);

    expect(evaluateSicBoPrediction({ kind: "parity", value: "odd" }, [1, 1, 1])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "parity", value: "even" }, [2, 2, 2])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "parity", value: "odd" }, [2, 2, 2])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "parity", value: "even" }, [1, 1, 1])).toBe(false);
  });

  test("exact total predictions cover totals three through eighteen", () => {
    expect(evaluateSicBoPrediction({ kind: "total", value: 3 }, [1, 1, 1])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "total", value: 18 }, [6, 6, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "total", value: 10 }, [2, 3, 5])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "total", value: 11 }, [1, 4, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "total", value: 12 }, [1, 5, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "total", value: 12 }, [2, 5, 6])).toBe(false);
  });

  test("specific-face prediction wins when the chosen face appears at least once", () => {
    expect(evaluateSicBoPrediction({ kind: "face", value: 1 }, [1, 2, 3])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "face", value: 4 }, [2, 4, 4])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "face", value: 6 }, [6, 6, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "face", value: 5 }, [1, 2, 3])).toBe(false);
  });

  test("Any Triple wins only when all three dice match", () => {
    expect(evaluateSicBoPrediction({ kind: "triple", value: "any" }, [1, 1, 1])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "triple", value: "any" }, [6, 6, 6])).toBe(true);
    expect(evaluateSicBoPrediction({ kind: "triple", value: "any" }, [1, 1, 2])).toBe(false);
    expect(evaluateSicBoPrediction({ kind: "triple", value: "any" }, [4, 5, 6])).toBe(false);
  });

  test("rejects invalid prediction values", () => {
    const invalidTotal = { kind: "total", value: 19 } as unknown as SicBoPrediction;
    const invalidFace = { kind: "face", value: 7 } as unknown as SicBoPrediction;
    const invalidSize = { kind: "size", value: "medium" } as unknown as SicBoPrediction;
    const invalidParity = { kind: "parity", value: "sideways" } as unknown as SicBoPrediction;
    const invalidTriple = { kind: "triple", value: "specific" } as unknown as SicBoPrediction;
    const invalidKind = { kind: "unknown", value: 1 } as unknown as SicBoPrediction;

    expect(() => evaluateSicBoPrediction(invalidTotal, [1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateSicBoPrediction(invalidFace, [1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateSicBoPrediction(invalidSize, [1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateSicBoPrediction(invalidParity, [1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateSicBoPrediction(invalidTriple, [1, 2, 3])).toThrow(RangeError);
    expect(() => evaluateSicBoPrediction(invalidKind, [1, 2, 3])).toThrow();
  });

  test("describes each prediction clearly", () => {
    expect(describeSicBoPrediction({ kind: "size", value: "small" })).toBe("SMALL");
    expect(describeSicBoPrediction({ kind: "size", value: "big" })).toBe("BIG");
    expect(describeSicBoPrediction({ kind: "parity", value: "odd" })).toBe("ODD");
    expect(describeSicBoPrediction({ kind: "parity", value: "even" })).toBe("EVEN");
    expect(describeSicBoPrediction({ kind: "total", value: 12 })).toBe("TOTAL 12");
    expect(describeSicBoPrediction({ kind: "face", value: 5 })).toBe("FACE 5");
    expect(describeSicBoPrediction({ kind: "triple", value: "any" })).toBe("ANY TRIPLE");
  });

  test("exhaustively evaluates all 216 possible dice combinations", () => {
    let combinationsChecked = 0;

    for (let first = 1; first <= 6; first += 1) {
      for (let second = 1; second <= 6; second += 1) {
        for (let third = 1; third <= 6; third += 1) {
          const dice = [first, second, third] as SicBoDice;
          const total = first + second + third;
          const triple = first === second && second === third;

          combinationsChecked += 1;

          expect(getSicBoTotal(dice)).toBe(total);
          expect(isSicBoTriple(dice)).toBe(triple);

          expect(
            evaluateSicBoPrediction({ kind: "size", value: "small" }, dice),
          ).toBe(!triple && total >= 4 && total <= 10);

          expect(
            evaluateSicBoPrediction({ kind: "size", value: "big" }, dice),
          ).toBe(!triple && total >= 11 && total <= 17);

          expect(
            evaluateSicBoPrediction({ kind: "parity", value: "odd" }, dice),
          ).toBe(!triple && total % 2 === 1);

          expect(
            evaluateSicBoPrediction({ kind: "parity", value: "even" }, dice),
          ).toBe(!triple && total % 2 === 0);

          expect(
            evaluateSicBoPrediction({ kind: "triple", value: "any" }, dice),
          ).toBe(triple);

          for (let exactTotal = 3; exactTotal <= 18; exactTotal += 1) {
            expect(
              evaluateSicBoPrediction(
                { kind: "total", value: exactTotal },
                dice,
              ),
            ).toBe(total === exactTotal);
          }

          for (let face = 1; face <= 6; face += 1) {
            expect(
              evaluateSicBoPrediction(
                { kind: "face", value: face },
                dice,
              ),
            ).toBe(dice.includes(face as 1 | 2 | 3 | 4 | 5 | 6));
          }
        }
      }
    }

    expect(combinationsChecked).toBe(216);
  });
});
/* ============================================================
   TASK 011 - SIC BO BROWSER TESTS
   ============================================================ */

test.describe("Sic Bo practice page", () => {
  async function openSicBo(page: import("@playwright/test").Page) {
    await page.goto("/games/sic-bo");
  }

  async function rollOnce(page: import("@playwright/test").Page) {
    await page.getByRole("button", { name: /roll/i }).first().click();

    await expect(page.getByRole("status")).toContainText(
      /Round \d+ complete/i,
      { timeout: 15000 }
    );
  }

  test("opens Sic Bo from the game lobby", async ({ page }) => {
    await page.goto("/games");

    const sicBoLink = page.locator('a[href="/games/sic-bo"]');

    await expect(sicBoLink).toBeVisible();
    await sicBoLink.click();

    await expect(page).toHaveURL(/\/games\/sic-bo$/);
    await expect(
      page.getByRole("heading", { name: /sic bo/i }).first()
    ).toBeVisible();
  });

  test("renders the practice table and three dice", async ({ page }) => {
    await openSicBo(page);

    await expect(page.getByText(
      "3 DICE · 216 POSSIBLE COMBINATIONS",
      { exact: true }
    )).toBeVisible();

    await expect(page.getByText(
      "NO WAGERS · NO PRIZES",
      { exact: true }
    )).toBeVisible();

    await expect(
      page.getByRole("group", { name: "Three dice results" })
    ).toBeVisible();

    await expect(page.locator(".sicbo-die")).toHaveCount(3);
  });

  test("supports all five prediction categories", async ({ page }) => {
    await openSicBo(page);

    const predictionTypes = page.getByRole("group", {
      name: "Prediction type",
    });

    await expect(predictionTypes).toBeVisible();

    for (const name of [
      "Small / Big",
      "Odd / Even",
      "Exact Total",
      "Specific Face",
      "Triple",
    ]) {
      await expect(
        predictionTypes.getByRole("button", { name })
      ).toBeVisible();
    }

    await predictionTypes.getByRole("button", {
      name: "Small / Big",
    }).click();

    await expect(
      page.getByRole("button", { name: "Predict BIG" })
    ).toBeVisible();

    await predictionTypes.getByRole("button", {
      name: "Odd / Even",
    }).click();

    await expect(
      page.getByRole("button", { name: "Predict EVEN" })
    ).toBeVisible();

    await predictionTypes.getByRole("button", {
      name: "Exact Total",
    }).click();

    await expect(
      page.getByRole("button", { name: "Predict total 18" })
    ).toBeVisible();

    await predictionTypes.getByRole("button", {
      name: "Specific Face",
    }).click();

    await expect(
      page.getByRole("button", { name: "Predict face 6" })
    ).toBeVisible();

    await predictionTypes.getByRole("button", {
      name: "Triple",
    }).click();

    await expect(
      page.getByRole("button", { name: "Predict any triple" })
    ).toBeVisible();
  });

  test("rolls three dice and records the first round", async ({ page }) => {
    await openSicBo(page);

    await rollOnce(page);

    await expect(page.locator(".sicbo-die")).toHaveCount(3);

    await expect(
      page.getByRole("img", { name: /Die 1 showing [1-6]/ })
    ).toBeVisible();

    await expect(page.locator(".sicbo-total-panel strong"))
      .toHaveText(/^(3|[4-9]|1[0-8])$/);

    await expect(page.locator(".sicbo-stats-grid strong").first())
      .toHaveText("1");

    await expect(page.locator(".sicbo-history-row"))
      .toHaveCount(1);
  });

  test("records consecutive rounds in recent history", async ({ page }) => {
    await openSicBo(page);

    await rollOnce(page);
    await rollOnce(page);

    await expect(page.locator(".sicbo-stats-grid strong").first())
      .toHaveText("2");

    await expect(page.locator(".sicbo-history-row"))
      .toHaveCount(2);
  });

  test("locks prediction controls while dice are rolling", async ({ page }) => {
    await openSicBo(page);

    const rollButton = page.getByRole("button", { name: /roll/i }).first();

    await rollButton.click();

    await expect(
      page.getByRole("button", { name: "Small / Big" })
    ).toBeDisabled();

    await expect(
      page.getByRole("status")
    ).toContainText(/Round 1 complete/i, { timeout: 15000 });
  });

  test("resets the practice session", async ({ page }) => {
    await openSicBo(page);

    await rollOnce(page);

    await page.getByRole("button", { name: /reset/i }).click();

    await expect(page.locator(".sicbo-stats-grid strong").first())
      .toHaveText("0");

    await expect(page.locator(".sicbo-history-row"))
      .toHaveCount(0);

    await expect(
      page.getByRole("button", { name: "Small / Big" })
    ).toHaveAttribute("aria-pressed", "true");
  });

  test("provides a link back to the game lobby", async ({ page }) => {
    await openSicBo(page);

    const backLink = page.getByRole("link", {
      name: /back to game lobby/i,
    });

    await expect(backLink).toBeVisible();
    await backLink.click();

    await expect(page).toHaveURL("/games");
  });

  test("fits a mobile viewport without horizontal page overflow", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await openSicBo(page);

    await expect(page.locator(".sicbo-page")).toBeVisible();

    const fitsViewport = await page.locator(".sicbo-page").evaluate(
      (element) => element.scrollWidth <= element.clientWidth + 1
    );

    expect(fitsViewport).toBe(true);
  });
});
