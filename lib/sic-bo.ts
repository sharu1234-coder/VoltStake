export const SIC_BO_FACES = [1, 2, 3, 4, 5, 6] as const;

export type SicBoDie = (typeof SIC_BO_FACES)[number];

export type SicBoDice = readonly [
  SicBoDie,
  SicBoDie,
  SicBoDie,
];

export type SicBoPrediction =
  | { kind: "size"; value: "small" | "big" }
  | { kind: "parity"; value: "odd" | "even" }
  | { kind: "total"; value: number }
  | { kind: "face"; value: number }
  | { kind: "triple"; value: "any" };

export type SicBoRoll = {
  dice: SicBoDice;
  total: number;
  isTriple: boolean;
};

function validateRandomSample(sample: number): void {
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError(
      "The random source must return a number in [0, 1).",
    );
  }
}

function validateDice(dice: readonly number[]): asserts dice is SicBoDice {
  if (dice.length !== 3) {
    throw new RangeError("Sic Bo requires exactly three dice.");
  }

  for (const face of dice) {
    if (
      !Number.isInteger(face) ||
      face < 1 ||
      face > 6
    ) {
      throw new RangeError(
        "Each Sic Bo die must be an integer from 1 to 6.",
      );
    }
  }
}

function validatePrediction(prediction: SicBoPrediction): void {
  switch (prediction.kind) {
    case "size":
      if (prediction.value !== "small" && prediction.value !== "big") {
        throw new RangeError("Invalid Sic Bo size prediction.");
      }
      return;

    case "parity":
      if (prediction.value !== "odd" && prediction.value !== "even") {
        throw new RangeError("Invalid Sic Bo parity prediction.");
      }
      return;

    case "total":
      if (
        !Number.isInteger(prediction.value) ||
        prediction.value < 3 ||
        prediction.value > 18
      ) {
        throw new RangeError("Exact totals must be integers from 3 to 18.");
      }
      return;

    case "face":
      if (
        !Number.isInteger(prediction.value) ||
        prediction.value < 1 ||
        prediction.value > 6
      ) {
        throw new RangeError("Specific die faces must be integers from 1 to 6.");
      }
      return;

    case "triple":
      if (prediction.value !== "any") {
        throw new RangeError("Invalid triple prediction.");
      }
      return;

    default:
      throw new Error("Unsupported Sic Bo prediction type.");
  }
}

export function getSicBoTotal(dice: readonly number[]): number {
  validateDice(dice);
  return dice[0] + dice[1] + dice[2];
}

export function isSicBoTriple(dice: readonly number[]): boolean {
  validateDice(dice);
  return dice[0] === dice[1] && dice[1] === dice[2];
}

export function rollSicBo(
  random: () => number = Math.random,
): SicBoRoll {
  const dice = Array.from({ length: 3 }, () => {
    const sample = random();
    validateRandomSample(sample);

    return (Math.floor(sample * 6) + 1) as SicBoDie;
  }) as [SicBoDie, SicBoDie, SicBoDie];

  const isTriple = dice[0] === dice[1] && dice[1] === dice[2];

  return {
    dice,
    total: dice[0] + dice[1] + dice[2],
    isTriple,
  };
}

/**
 * Evaluates one prediction against a three-dice Sic Bo result.
 *
 * Small: totals 4-10, excluding all triples.
 * Big: totals 11-17, excluding all triples.
 * Odd / Even: total parity, excluding all triples.
 * Total: exact sum from 3-18.
 * Face: selected value appears on at least one die.
 * Triple: all three dice show the same value.
 */
export function evaluateSicBoPrediction(
  prediction: SicBoPrediction,
  dice: readonly number[],
): boolean {
  validateDice(dice);
  validatePrediction(prediction);

  const total = dice[0] + dice[1] + dice[2];
  const isTriple = dice[0] === dice[1] && dice[1] === dice[2];

  switch (prediction.kind) {
    case "size":
      if (isTriple) return false;

      return prediction.value === "small"
        ? total >= 4 && total <= 10
        : total >= 11 && total <= 17;

    case "parity":
      if (isTriple) return false;

      return prediction.value === "even"
        ? total % 2 === 0
        : total % 2 === 1;

    case "total":
      return total === prediction.value;

    case "face":
      return dice.includes(prediction.value as SicBoDie);

    case "triple":
      return isTriple;
  }
}

export function describeSicBoPrediction(
  prediction: SicBoPrediction,
): string {
  validatePrediction(prediction);

  switch (prediction.kind) {
    case "size":
      return prediction.value.toUpperCase();

    case "parity":
      return prediction.value.toUpperCase();

    case "total":
      return `TOTAL ${prediction.value}`;

    case "face":
      return `FACE ${prediction.value}`;

    case "triple":
      return "ANY TRIPLE";
  }
}