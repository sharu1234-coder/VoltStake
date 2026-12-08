export const EUROPEAN_WHEEL_ORDER = [
  0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10,
  5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26,
] as const;

export type RouletteColor = "green" | "red" | "black";

export type RoulettePrediction =
  | { kind: "number"; value: number }
  | { kind: "color"; value: "red" | "black" | "green" }
  | { kind: "parity"; value: "odd" | "even" }
  | { kind: "range"; value: "low" | "high" };

const RED_NUMBERS = new Set<number>([
  1, 3, 5, 7, 9, 12, 14, 16, 18,
  19, 21, 23, 25, 27, 30, 32, 34, 36,
]);

export function getRouletteColor(number: number): RouletteColor {
  if (!Number.isInteger(number) || number < 0 || number > 36) {
    throw new RangeError("European roulette numbers must be integers from 0 to 36.");
  }

  if (number === 0) return "green";
  return RED_NUMBERS.has(number) ? "red" : "black";
}

export function spinRoulette(random: () => number = Math.random): number {
  const sample = random();

  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError("The random source must return a number in the range [0, 1).");
  }

  return Math.floor(sample * EUROPEAN_WHEEL_ORDER.length);
}

export function isWinningPrediction(
  prediction: RoulettePrediction,
  resultNumber: number,
): boolean {
  const resultColor = getRouletteColor(resultNumber);

  switch (prediction.kind) {
    case "number":
      return prediction.value === resultNumber;

    case "color":
      return prediction.value === resultColor;

    case "parity":
      return resultNumber !== 0 &&
        (resultNumber % 2 === 0 ? "even" : "odd") === prediction.value;

    case "range":
      if (resultNumber === 0) return false;
      return prediction.value === "low"
        ? resultNumber >= 1 && resultNumber <= 18
        : resultNumber >= 19 && resultNumber <= 36;
  }
}