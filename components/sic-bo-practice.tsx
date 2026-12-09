"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import {
  describeSicBoPrediction,
  evaluateSicBoPrediction,
  rollSicBo,
  type SicBoDice,
  type SicBoPrediction,
  type SicBoRoll,
} from "@/lib/sic-bo";

type PredictionKind = SicBoPrediction["kind"];

type SessionStats = {
  rounds: number;
  matched: number;
  missed: number;
};

type CompletedRound = SicBoRoll & {
  prediction: SicBoPrediction;
  matched: boolean;
  roundNumber: number;
};

type HistoryEntry = {
  roundNumber: number;
  dice: SicBoDice;
  total: number;
  prediction: string;
  matched: boolean;
};

const EMPTY_STATS: SessionStats = {
  rounds: 0,
  matched: 0,
  missed: 0,
};

const PREDICTION_TYPES: Array<{
  kind: PredictionKind;
  label: string;
}> = [
  { kind: "size", label: "Small / Big" },
  { kind: "parity", label: "Odd / Even" },
  { kind: "total", label: "Exact Total" },
  { kind: "face", label: "Specific Face" },
  { kind: "triple", label: "Triple" },
];

const SIZE_OPTIONS = [
  { value: "small", label: "SMALL", detail: "Total 4–10 · No triples" },
  { value: "big", label: "BIG", detail: "Total 11–17 · No triples" },
] as const;

const PARITY_OPTIONS = [
  { value: "odd", label: "ODD" },
  { value: "even", label: "EVEN" },
] as const;

const PIP_POSITIONS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

function defaultPrediction(kind: PredictionKind): SicBoPrediction {
  switch (kind) {
    case "size":
      return { kind: "size", value: "small" };
    case "parity":
      return { kind: "parity", value: "odd" };
    case "total":
      return { kind: "total", value: 3 };
    case "face":
      return { kind: "face", value: 1 };
    case "triple":
      return { kind: "triple", value: "any" };
  }
}

function addRoundToStats(
  current: SessionStats,
  matched: boolean,
): SessionStats {
  return {
    rounds: current.rounds + 1,
    matched: current.matched + (matched ? 1 : 0),
    missed: current.missed + (matched ? 0 : 1),
  };
}

function DiceFace({
  value,
  index,
}: {
  value: number | null;
  index: number;
}) {
  const visiblePips = value === null ? [] : PIP_POSITIONS[value];

  return (
    <div
      className={`sicbo-die${value === null ? " sicbo-die--empty" : ""}`}
      role="img"
      aria-label={
        value === null
          ? `Die ${index} not rolled`
          : `Die ${index} showing ${value}`
      }
    >
      <div className="sicbo-die-pips" aria-hidden="true">
        {Array.from({ length: 9 }, (_, position) => (
          <span
            key={position}
            className={
              visiblePips.includes(position)
                ? "sicbo-die-pip is-visible"
                : "sicbo-die-pip"
            }
          />
        ))}
      </div>
      {value === null && (
        <span className="sicbo-die-question">?</span>
      )}
    </div>
  );
}

export default function SicBoPractice() {
  const [prediction, setPrediction] = useState<SicBoPrediction>(
    defaultPrediction("size"),
  );
  const [dice, setDice] = useState<SicBoDice | null>(null);
  const [currentRound, setCurrentRound] =
    useState<CompletedRound | null>(null);
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [isRolling, setIsRolling] = useState(false);

  const [statusMessage, setStatusMessage] = useState(
    "Choose a prediction and roll the three practice dice.",
  );

  const timerRef = useRef<number | null>(null);

  const accuracy =
    stats.rounds > 0
      ? Math.round((stats.matched / stats.rounds) * 100)
      : 0;

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  function isSelected(option: SicBoPrediction): boolean {
    return (
      prediction.kind === option.kind &&
      prediction.value === option.value
    );
  }

  function selectKind(kind: PredictionKind) {
    if (isRolling) return;
    setPrediction(defaultPrediction(kind));
  }

  function choosePrediction(option: SicBoPrediction) {
    if (isRolling) return;
    setPrediction(option);
  }

  function rollPracticeDice() {
    if (isRolling) return;

    // Randomness is generated only after a real user interaction.
    const generated = rollSicBo();
    const matched = evaluateSicBoPrediction(
      prediction,
      generated.dice,
    );
    const roundNumber = stats.rounds + 1;

    const completed: CompletedRound = {
      ...generated,
      prediction,
      matched,
      roundNumber,
    };

    setDice(generated.dice);
    setCurrentRound(null);
    setIsRolling(true);
    setStatusMessage(
      "The dice are rolling. Your prediction is locked.",
    );

    // Allow all three dice animations to finish before revealing the result.
    timerRef.current = window.setTimeout(() => {
      setCurrentRound(completed);
      setStats((current) =>
        addRoundToStats(current, matched),
      );

      const entry: HistoryEntry = {
        roundNumber,
        dice: generated.dice,
        total: generated.total,
        prediction: describeSicBoPrediction(prediction),
        matched,
      };

      setHistory((current) => [entry, ...current].slice(0, 6));
      setIsRolling(false);
      setStatusMessage(
        `Round ${roundNumber} complete. Total ${generated.total}. ${
          matched
            ? "Your prediction matched."
            : "Your prediction did not match."
        }`,
      );

      timerRef.current = null;
    }, 1100);
  }

  function resetSession() {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setIsRolling(false);
    setPrediction(defaultPrediction("size"));
    setDice(null);
    setCurrentRound(null);
    setStats(EMPTY_STATS);
    setHistory([]);
    setStatusMessage(
      "Session reset. Choose a prediction to start again.",
    );
  }

  return (
    <main className="sicbo-page">
      <section className="sicbo-hero section-shell">
        <div className="sicbo-breadcrumb">
          <Link href="/games">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to game lobby
          </Link>
          <span>/</span>
          <span>SIC BO PRACTICE</span>
        </div>

        <div className="sicbo-title-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE CLASSIC THREE-DICE GAME
            </div>
            <h1>
              SIC BO <span>PRACTICE.</span>
            </h1>
            <p>
              Explore three-dice combinations, learn the traditional
              result categories and test your predictions in a free
              practice session.
            </p>
          </div>

          <div className="sicbo-no-stakes">
            <ShieldCheck size={16} aria-hidden="true" />
            NO WAGERS · NO PRIZES
          </div>
        </div>
      </section>

      <section
        className="sicbo-session section-shell"
        aria-label="Practice session statistics"
      >
        <div className="sicbo-session-heading">
          <span>YOUR PRACTICE SESSION</span>
          <span>
            <span className="sicbo-live-dot" />
            LOCAL SESSION ONLY
          </span>
          <button
            type="button"
            className="sicbo-reset"
            onClick={resetSession}
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset session
          </button>
        </div>

        <div className="sicbo-stats-grid">
          <div>
            <span>ROUNDS</span>
            <strong>{stats.rounds}</strong>
          </div>
          <div>
            <span>MATCHED</span>
            <strong>{stats.matched}</strong>
          </div>
          <div>
            <span>MISSED</span>
            <strong>{stats.missed}</strong>
          </div>
          <div>
            <span>ACCURACY</span>
            <strong>{accuracy}%</strong>
          </div>
        </div>
      </section>

      <section className="sicbo-play-layout section-shell">
        <div className="sicbo-table-card">
          <div className="sicbo-table-topline">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              VOLTSTAKE DICE TABLE
            </span>
            <span>3 DICE · 216 POSSIBLE COMBINATIONS</span>
          </div>

          <div className="sicbo-table">
            <div className="sicbo-table-decoration" aria-hidden="true">
              VS
            </div>

            <div className="sicbo-table-label">
              {isRolling
                ? "THE DICE ARE ROLLING"
                : currentRound
                  ? "THE RESULT IS IN"
                  : "READY FOR YOUR ROLL"}
            </div>

            <div
              className={`sicbo-dice-stage${
                isRolling ? " is-rolling" : ""
              }`}
              role="group"
              aria-label="Three dice results"
            >
              {([0, 1, 2] as const).map((index) => (
                <DiceFace
                  key={index}
                  index={index + 1}
                  value={dice ? dice[index] : null}
                />
              ))}
            </div>

            <div className="sicbo-total-panel">
              <span>COMBINED TOTAL</span>
              <strong>
                {currentRound ? currentRound.total : "--"}
              </strong>
            </div>

            <div className="sicbo-result-panel" aria-label="Roll result">
              {isRolling ? (
                <>
                  <span>RESULT</span>
                  <strong className="sicbo-rolling-label">
                    ROLLING...
                  </strong>
                </>
              ) : currentRound ? (
                <>
                  <span>
                    ROUND {currentRound.roundNumber} ·{" "}
                    {currentRound.isTriple
                      ? "TRIPLE"
                      : "STANDARD RESULT"}
                  </span>
                  <strong>
                    {currentRound.matched
                      ? "PREDICTION MATCHED"
                      : "NOT MATCHED"}
                  </strong>
                  <span className="sicbo-result-prediction">
                    PREDICTED{" "}
                    {describeSicBoPrediction(currentRound.prediction)}
                  </span>
                </>
              ) : (
                <>
                  <span>RESULT</span>
                  <strong>WAITING FOR DICE</strong>
                </>
              )}
            </div>
          </div>

          {currentRound && (
            <div className="sicbo-round-explanation">
              <div>
                <CheckCircle2 size={15} aria-hidden="true" />
                ROUND BREAKDOWN
              </div>
              <p>
                Dice: {currentRound.dice.join(" · ")}. Combined total:{" "}
                {currentRound.total}.{" "}
                {currentRound.isTriple
                  ? "All three dice match, so this is a triple."
                  : "The three dice do not form a triple."}
              </p>
              <p>
                Your prediction was{" "}
                {describeSicBoPrediction(currentRound.prediction)}.{" "}
                {currentRound.matched
                  ? "The result matches your selection."
                  : "The result does not match your selection."}
              </p>
            </div>
          )}
        </div>

        <aside
          className="sicbo-controls-card"
          aria-label="Practice controls"
        >
          <div className="sicbo-control-heading">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              PREDICTION STUDIO
            </div>
            <h2>
              CHOOSE YOUR <span>RESULT.</span>
            </h2>
            <p>
              Select a prediction category and then choose the result
              you want to test.
            </p>
          </div>

          <div
            className="sicbo-prediction-types"
            role="group"
            aria-label="Prediction type"
          >
            {PREDICTION_TYPES.map((item) => (
              <button
                key={item.kind}
                type="button"
                className={
                  prediction.kind === item.kind ? "is-active" : ""
                }
                aria-pressed={prediction.kind === item.kind}
                disabled={isRolling}
                onClick={() => selectKind(item.kind)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div
            className="sicbo-options"
            role="group"
            aria-label="Prediction options"
          >
            {prediction.kind === "size" &&
              SIZE_OPTIONS.map((item) => {
                const option: SicBoPrediction = {
                  kind: "size",
                  value: item.value,
                };

                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`sicbo-option${
                      isSelected(option) ? " is-selected" : ""
                    }`}
                    aria-label={`Predict ${item.label}`}
                    aria-pressed={isSelected(option)}
                    disabled={isRolling}
                    onClick={() => choosePrediction(option)}
                  >
                    <strong>{item.label}</strong>
                    <span>{item.detail}</span>
                  </button>
                );
              })}

            {prediction.kind === "parity" &&
              PARITY_OPTIONS.map((item) => {
                const option: SicBoPrediction = {
                  kind: "parity",
                  value: item.value,
                };

                return (
                  <button
                    key={item.value}
                    type="button"
                    className={`sicbo-option${
                      isSelected(option) ? " is-selected" : ""
                    }`}
                    aria-label={`Predict ${item.label}`}
                    aria-pressed={isSelected(option)}
                    disabled={isRolling}
                    onClick={() => choosePrediction(option)}
                  >
                    <strong>{item.label}</strong>
                    <span>Non-triple totals only</span>
                  </button>
                );
              })}

            {prediction.kind === "total" &&
              Array.from({ length: 16 }, (_, index) => index + 3).map(
                (value) => {
                  const option: SicBoPrediction = {
                    kind: "total",
                    value,
                  };

                  return (
                    <button
                      key={value}
                      type="button"
                      className={`sicbo-number-option${
                        isSelected(option) ? " is-selected" : ""
                      }`}
                      aria-label={`Predict total ${value}`}
                      aria-pressed={isSelected(option)}
                      disabled={isRolling}
                      onClick={() => choosePrediction(option)}
                    >
                      {value}
                    </button>
                  );
                },
              )}

            {prediction.kind === "face" &&
              Array.from({ length: 6 }, (_, index) => index + 1).map(
                (value) => {
                  const option: SicBoPrediction = {
                    kind: "face",
                    value,
                  };

                  return (
                    <button
                      key={value}
                      type="button"
                      className={`sicbo-number-option sicbo-face-option${
                        isSelected(option) ? " is-selected" : ""
                      }`}
                      aria-label={`Predict face ${value}`}
                      aria-pressed={isSelected(option)}
                      disabled={isRolling}
                      onClick={() => choosePrediction(option)}
                    >
                      {value}
                    </button>
                  );
                },
              )}

            {prediction.kind === "triple" && (
              <button
                type="button"
                className={`sicbo-option sicbo-triple-option${
                  isSelected({ kind: "triple", value: "any" })
                    ? " is-selected"
                    : ""
                }`}
                aria-label="Predict any triple"
                aria-pressed={isSelected({
                  kind: "triple",
                  value: "any",
                })}
                disabled={isRolling}
                onClick={() =>
                  choosePrediction({ kind: "triple", value: "any" })
                }
              >
                <strong>ANY TRIPLE</strong>
                <span>All three dice show the same face</span>
              </button>
            )}
          </div>

          <div className="sicbo-selection-summary">
            <Target size={15} aria-hidden="true" />
            <span>
              YOUR PREDICTION:{" "}
              <strong>{describeSicBoPrediction(prediction)}</strong>
            </span>
          </div>

          <button
            type="button"
            className="sicbo-roll-button"
            onClick={rollPracticeDice}
            disabled={isRolling}
          >
            {isRolling ? "Rolling Dice..." : "Roll Practice Dice"}
            <Sparkles size={16} aria-hidden="true" />
          </button>

          <p className="sicbo-status" role="status" aria-live="polite">
            {statusMessage}
          </p>

          <div className="sicbo-table-note">
            <ShieldCheck size={14} aria-hidden="true" />
            <span>
              Free practice only. No stakes, cash value or prizes.
            </span>
          </div>
        </aside>
      </section>

      <section className="sicbo-history section-shell">
        <div className="sicbo-history-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              SESSION RECORD
            </div>
            <h2>
              RECENT <span>ROLLS.</span>
            </h2>
          </div>
          <span>{history.length} OF 6 RECENT ROUNDS</span>
        </div>

        {history.length > 0 ? (
          <div className="sicbo-history-list">
            {history.map((entry) => (
              <article
                className="sicbo-history-row"
                key={entry.roundNumber}
              >
                <span className="sicbo-history-number">
                  #{String(entry.roundNumber).padStart(2, "0")}
                </span>

                <div className="sicbo-history-dice">
                  {entry.dice.map((face, index) => (
                    <span key={index}>{face}</span>
                  ))}
                </div>

                <div className="sicbo-history-total">
                  <strong>TOTAL {entry.total}</strong>
                  <span>{entry.prediction}</span>
                </div>

                <span
                  className={
                    entry.matched
                      ? "sicbo-history-match"
                      : "sicbo-history-miss"
                  }
                >
                  {entry.matched ? "MATCHED" : "NOT MATCHED"}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <p className="sicbo-history-empty">
            Your completed practice rounds will appear here.
          </p>
        )}
      </section>

      <section className="sicbo-rules section-shell">
        <div className="sicbo-rules-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            QUICK REFERENCE
          </div>
          <h2>
            UNDERSTAND <span>SIC BO.</span>
          </h2>
        </div>

        <div className="sicbo-rules-grid">
          <article>
            <span>01</span>
            <h3>Three dice</h3>
            <p>
              Three standard six-sided dice create 216 equally likely
              ordered combinations.
            </p>
          </article>
          <article>
            <span>02</span>
            <h3>Small and Big</h3>
            <p>
              Small covers totals 4–10. Big covers 11–17. Both exclude
              every triple.
            </p>
          </article>
          <article>
            <span>03</span>
            <h3>Odd and Even</h3>
            <p>
              These describe the total&apos;s parity. All triples are
              excluded from both categories.
            </p>
          </article>
          <article>
            <span>04</span>
            <h3>Exact totals</h3>
            <p>
              An exact-total result ranges from 3 to 18, including
              totals that are triples.
            </p>
          </article>
          <article>
            <span>05</span>
            <h3>Specific face</h3>
            <p>
              A selected face matches when it appears on at least one
              of the three dice.
            </p>
          </article>
          <article>
            <span>06</span>
            <h3>Any Triple</h3>
            <p>
              A triple occurs when all three dice show the same face,
              from 1-1-1 to 6-6-6.
            </p>
          </article>
        </div>

        <p className="sicbo-disclaimer">
          VoltStake is a free social-play practice simulator. No
          real-money activity, wagers, deposits, withdrawals, cash
          prizes, purchasable credits or redeemable rewards are offered.
          Session statistics and practice history are local to this
          page session.
        </p>
      </section>

      <div className="sicbo-bottom-link section-shell">
        <Link href="/games">
          <ArrowLeft size={15} aria-hidden="true" />
          Return to all game concepts
        </Link>
      </div>
    </main>
  );
}
