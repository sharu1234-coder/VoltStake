"use client";

import { useEffect, useRef, useState, type TransitionEvent } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import {
  EUROPEAN_WHEEL_ORDER,
  getRouletteColor,
  isWinningPrediction,
  spinRoulette,
  type RouletteColor,
  type RoulettePrediction,
} from "@/lib/roulette";

type SessionStats = {
  spins: number;
  correct: number;
  missed: number;
};

type CompletedResult = {
  number: number;
  color: RouletteColor;
  matched: boolean;
};

type PendingSpin = {
  number: number;
  index: number;
  prediction: RoulettePrediction;
};

const EMPTY_STATS: SessionStats = {
  spins: 0,
  correct: 0,
  missed: 0,
};

const PREDICTION_TYPES: Array<{
  kind: RoulettePrediction["kind"];
  label: string;
}> = [
  { kind: "number", label: "Number" },
  { kind: "color", label: "Colour" },
  { kind: "parity", label: "Odd / even" },
  { kind: "range", label: "Low / high" },
];

const COLOR_OPTIONS = [
  { value: "red", label: "RED" },
  { value: "black", label: "BLACK" },
  { value: "green", label: "GREEN" },
] as const;

const PARITY_OPTIONS = [
  { value: "odd", label: "ODD" },
  { value: "even", label: "EVEN" },
] as const;

const RANGE_OPTIONS = [
  { value: "low", label: "LOW", detail: "1–18" },
  { value: "high", label: "HIGH", detail: "19–36" },
] as const;

const WHEEL_CENTER = 210;
const WHEEL_RADIUS = 197;
const LABEL_RADIUS = 157;
const POCKET_ANGLE = 360 / EUROPEAN_WHEEL_ORDER.length;

function pointAtRadius(radius: number, degrees: number) {
  const radians = (degrees * Math.PI) / 180;

  return {
    x: WHEEL_CENTER + Math.cos(radians) * radius,
    y: WHEEL_CENTER + Math.sin(radians) * radius,
  };
}

function getPocketPath(index: number) {
  const start = pointAtRadius(
    WHEEL_RADIUS,
    -90 + (index - 0.5) * POCKET_ANGLE,
  );
  const end = pointAtRadius(
    WHEEL_RADIUS,
    -90 + (index + 0.5) * POCKET_ANGLE,
  );

  return [
    `M ${WHEEL_CENTER} ${WHEEL_CENTER}`,
    `L ${start.x.toFixed(3)} ${start.y.toFixed(3)}`,
    `A ${WHEEL_RADIUS} ${WHEEL_RADIUS} 0 0 1`,
    `${end.x.toFixed(3)} ${end.y.toFixed(3)}`,
    "Z",
  ].join(" ");
}

function defaultPrediction(
  kind: RoulettePrediction["kind"],
): RoulettePrediction {
  switch (kind) {
    case "number":
      return { kind: "number", value: 17 };
    case "color":
      return { kind: "color", value: "red" };
    case "parity":
      return { kind: "parity", value: "odd" };
    case "range":
      return { kind: "range", value: "low" };
  }
}

function describePrediction(prediction: RoulettePrediction): string {
  switch (prediction.kind) {
    case "number":
      return `number ${prediction.value}`;
    case "color":
      return `${prediction.value} colour`;
    case "parity":
      return `${prediction.value} number`;
    case "range":
      return prediction.value === "low" ? "low range (1–18)" : "high range (19–36)";
  }
}

function getColorClass(color: RouletteColor) {
  return `roulette-option--${color}`;
}

export default function RoulettePractice() {
  const [prediction, setPrediction] = useState<RoulettePrediction>({
    kind: "number",
    value: 17,
  });
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [isSpinning, setIsSpinning] = useState(false);
  const [currentResult, setCurrentResult] = useState<CompletedResult | null>(null);
  const [statusMessage, setStatusMessage] = useState(
    "Choose a prediction, then spin the wheel to reveal a result.",
  );

  const wheelRotationRef = useRef(0);
  const lastPocketIndexRef = useRef(0);
  const pendingSpinRef = useRef<PendingSpin | null>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  function finishSpin() {
    const pending = pendingSpinRef.current;
    if (!pending) return;

    pendingSpinRef.current = null;

    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    lastPocketIndexRef.current = pending.index;

    const color = getRouletteColor(pending.number);
    const matched = isWinningPrediction(pending.prediction, pending.number);
    const completedResult: CompletedResult = {
      number: pending.number,
      color,
      matched,
    };

    setCurrentResult(completedResult);
    setStats((current) => ({
      spins: current.spins + 1,
      correct: current.correct + (matched ? 1 : 0),
      missed: current.missed + (matched ? 0 : 1),
    }));
    setStatusMessage(
      `${matched ? "Correct prediction." : "No match."} Number ${pending.number} is ${color}.`,
    );
    setIsSpinning(false);
  }

  function handleWheelTransitionEnd(
    event: TransitionEvent<HTMLDivElement>,
  ) {
    if (event.target !== event.currentTarget) return;
    finishSpin();
  }

  function handleSpin() {
    if (isSpinning) return;

    const number = spinRoulette();
    const index = EUROPEAN_WHEEL_ORDER.indexOf(
      number as (typeof EUROPEAN_WHEEL_ORDER)[number],
    );

    const pocketDelta =
      (lastPocketIndexRef.current - index + EUROPEAN_WHEEL_ORDER.length) %
      EUROPEAN_WHEEL_ORDER.length;

    const nextRotation =
      wheelRotationRef.current + 5 * 360 + pocketDelta * POCKET_ANGLE;

    wheelRotationRef.current = nextRotation;
    pendingSpinRef.current = {
      number,
      index,
      prediction,
    };

    setCurrentResult(null);
    setStatusMessage("The wheel is spinning. Your prediction is locked for this spin.");
    setIsSpinning(true);
    setWheelRotation(nextRotation);

    timeoutRef.current = window.setTimeout(finishSpin, 4600);
  }

  function handleResetSession() {
    if (isSpinning) return;

    setStats(EMPTY_STATS);
    setCurrentResult(null);
    setStatusMessage("Session statistics reset. Choose a prediction and spin again.");
  }

  const accuracy = stats.spins > 0
    ? Math.round((stats.correct / stats.spins) * 100)
    : 0;

  return (
    <main className="roulette-page">
      <section className="roulette-hero section-shell">
        <div className="roulette-breadcrumb">
          <Link href="/games">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to game lobby
          </Link>
          <span>/</span>
          <span>EUROPEAN ROULETTE PRACTICE</span>
        </div>

        <div className="roulette-title-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE SINGLE-ZERO WHEEL
            </div>
            <h1>
              EUROPEAN ROULETTE <span>PRACTICE.</span>
            </h1>
            <p>
              Explore the classic wheel, make predictions and learn the number
              layout at your own pace.
            </p>
          </div>

          <div className="roulette-no-stakes">
            <ShieldCheck size={16} aria-hidden="true" />
            NO WAGERS · NO PRIZES
          </div>
        </div>
      </section>

      <section
        className="roulette-session section-shell"
        aria-label="Practice session statistics"
      >
        <div className="roulette-session-heading">
          <span>YOUR PRACTICE SESSION</span>
          <span>
            <span className="roulette-live-dot" />
            LOCAL SESSION ONLY
          </span>
          <button
            className="roulette-reset"
            type="button"
            onClick={handleResetSession}
            disabled={isSpinning}
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset session
          </button>
        </div>

        <div className="roulette-stats-grid">
          <div className="roulette-stat">
            <span>SPINS</span>
            <strong className="roulette-stat-value">{stats.spins}</strong>
          </div>
          <div className="roulette-stat">
            <span>CORRECT</span>
            <strong className="roulette-stat-value">{stats.correct}</strong>
          </div>
          <div className="roulette-stat">
            <span>MISSED</span>
            <strong className="roulette-stat-value">{stats.missed}</strong>
          </div>
          <div className="roulette-stat">
            <span>ACCURACY</span>
            <strong className="roulette-stat-value">{accuracy}%</strong>
          </div>
        </div>
      </section>

      <section className="roulette-play-layout section-shell">
        <div className="roulette-wheel-card">
          <div className="roulette-card-heading">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              VOLTSTAKE PRACTICE WHEEL
            </span>
            <span>37 POCKETS · SINGLE ZERO</span>
          </div>

          <div className="roulette-wheel-stage">
            <div className="roulette-wheel-frame">
              <div className="roulette-pointer" aria-hidden="true" />

              <div
                className="roulette-wheel-rotor"
                style={{ transform: `rotate(${wheelRotation}deg)` }}
                onTransitionEnd={handleWheelTransitionEnd}
                aria-hidden="true"
              >
                <svg
                  className="roulette-wheel-svg"
                  viewBox="0 0 420 420"
                  role="img"
                  aria-label="European roulette wheel with numbers zero through thirty-six"
                >
                  {EUROPEAN_WHEEL_ORDER.map((number, index) => {
                    const color = getRouletteColor(number);
                    const labelPosition = pointAtRadius(
                      LABEL_RADIUS,
                      -90 + index * POCKET_ANGLE,
                    );

                    return (
                      <g key={number}>
                        <path
                          className="roulette-pocket"
                          d={getPocketPath(index)}
                          fill={
                            color === "green"
                              ? "#198455"
                              : color === "red"
                                ? "#a83237"
                                : "#172025"
                          }
                          stroke="#d6c59d"
                          strokeWidth="1.35"
                        />
                        <text
                          className="roulette-pocket-label"
                          x={labelPosition.x}
                          y={labelPosition.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                        >
                          {number}
                        </text>
                      </g>
                    );
                  })}

                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r="198"
                    fill="none"
                    stroke="#d5bd88"
                    strokeWidth="4"
                  />
                  <circle
                    cx={WHEEL_CENTER}
                    cy={WHEEL_CENTER}
                    r="122"
                    fill="none"
                    stroke="rgba(231, 214, 174, .55)"
                    strokeWidth="2"
                  />
                </svg>
              </div>

              <div className="roulette-wheel-hub" aria-hidden="true">
                <strong>VS</strong>
                <span>VOLTSTAKE</span>
              </div>
            </div>
          </div>

          <div className="roulette-wheel-caption">
            <span>EUROPEAN WHEEL</span>
            <span>0 · 1–36</span>
          </div>
        </div>

        <section
          className="roulette-control-card"
          aria-label="Prediction controls"
        >
          <div className="roulette-control-heading">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              MAKE YOUR SELECTION
            </div>
            <h2>YOUR <span>PREDICTION.</span></h2>
            <p>Choose one outcome to compare with the next wheel result.</p>
          </div>

          <div
            className="roulette-prediction-types"
            role="group"
            aria-label="Prediction type"
          >
            {PREDICTION_TYPES.map((item) => (
              <button
                key={item.kind}
                className={
                  prediction.kind === item.kind ? "is-active" : ""
                }
                type="button"
                disabled={isSpinning}
                aria-pressed={prediction.kind === item.kind}
                onClick={() => setPrediction(defaultPrediction(item.kind))}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="roulette-options-heading">
            <span>PREDICTION OPTIONS</span>
            <span>{describePrediction(prediction).toUpperCase()}</span>
          </div>

          <div
            className={`roulette-option-grid roulette-option-grid--${prediction.kind}`}
            role="group"
            aria-label="Prediction options"
          >
            {prediction.kind === "number" &&
              Array.from({ length: 37 }, (_, number) => {
                const color = getRouletteColor(number);
                const selected = prediction.value === number;

                return (
                  <button
                    key={number}
                    className={[
                      "roulette-option",
                      getColorClass(color),
                      selected ? "is-selected" : "",
                    ].filter(Boolean).join(" ")}
                    type="button"
                    disabled={isSpinning}
                    aria-label={`Number ${number}, ${color}`}
                    aria-pressed={selected}
                    onClick={() => setPrediction({ kind: "number", value: number })}
                  >
                    {number}
                  </button>
                );
              })}

            {prediction.kind === "color" &&
              COLOR_OPTIONS.map((option) => {
                const selected = prediction.value === option.value;

                return (
                  <button
                    key={option.value}
                    className={[
                      "roulette-option",
                      getColorClass(option.value),
                      selected ? "is-selected" : "",
                    ].filter(Boolean).join(" ")}
                    type="button"
                    disabled={isSpinning}
                    aria-label={`Predict ${option.value}`}
                    aria-pressed={selected}
                    onClick={() =>
                      setPrediction({ kind: "color", value: option.value })
                    }
                  >
                    {option.label}
                  </button>
                );
              })}

            {prediction.kind === "parity" &&
              PARITY_OPTIONS.map((option) => {
                const selected = prediction.value === option.value;

                return (
                  <button
                    key={option.value}
                    className={`roulette-option roulette-option--neutral${selected ? " is-selected" : ""}`}
                    type="button"
                    disabled={isSpinning}
                    aria-label={`Predict ${option.value}`}
                    aria-pressed={selected}
                    onClick={() =>
                      setPrediction({ kind: "parity", value: option.value })
                    }
                  >
                    {option.label}
                  </button>
                );
              })}

            {prediction.kind === "range" &&
              RANGE_OPTIONS.map((option) => {
                const selected = prediction.value === option.value;

                return (
                  <button
                    key={option.value}
                    className={`roulette-option roulette-option--neutral${selected ? " is-selected" : ""}`}
                    type="button"
                    disabled={isSpinning}
                    aria-label={`Predict ${option.value} range ${option.detail}`}
                    aria-pressed={selected}
                    onClick={() =>
                      setPrediction({ kind: "range", value: option.value })
                    }
                  >
                    <strong>{option.label}</strong>
                    <span>{option.detail}</span>
                  </button>
                );
              })}
          </div>

          <div className="roulette-selected-summary">
            <Target size={15} aria-hidden="true" />
            <span>
              Selected: <strong>{describePrediction(prediction)}</strong>
            </span>
          </div>

          <button
            className="roulette-spin-button"
            type="button"
            onClick={handleSpin}
            disabled={isSpinning}
          >
            {isSpinning ? "Wheel spinning..." : "Spin Practice Wheel"}
            <Sparkles size={16} aria-hidden="true" />
          </button>

          <div className="roulette-result-panel">
            {currentResult ? (
              <>
                <div>
                  <span>LAST RESULT</span>
                  <strong>{currentResult.matched ? "PREDICTION MATCHED" : "PRACTICE RESULT"}</strong>
                </div>
                <div className={`roulette-result-number roulette-result-number--${currentResult.color}`}>
                  {currentResult.number}
                </div>
                <span className="roulette-result-color">
                  {currentResult.color.toUpperCase()}
                </span>
              </>
            ) : (
              <div className="roulette-result-empty">
                <span>LAST RESULT</span>
                <strong>{isSpinning ? "THE WHEEL IS IN MOTION" : "READY FOR A SPIN"}</strong>
              </div>
            )}
          </div>

          <p className="roulette-status" role="status" aria-live="polite">
            {statusMessage}
          </p>
        </section>
      </section>

      <section className="roulette-rules section-shell">
        <div className="roulette-rules-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            QUICK REFERENCE
          </div>
          <h2>UNDERSTAND THE <span>WHEEL.</span></h2>
        </div>

        <div className="roulette-rules-grid">
          <article>
            <span>01</span>
            <h3>One zero</h3>
            <p>The European wheel has one green zero and thirty-six numbered pockets.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Red and black</h3>
            <p>Numbers from 1 to 36 are split between eighteen red and eighteen black pockets.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Odd and even</h3>
            <p>Zero is neither odd nor even. Only numbered pockets are included in these groups.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Low and high</h3>
            <p>Low means 1–18. High means 19–36. Zero is outside both ranges.</p>
          </article>
        </div>

        <p className="roulette-practice-disclaimer">
          VoltStake is a free social-play simulator. No real-money activity,
          wagers, deposits, withdrawals, cash prizes, purchasable credits or
          redeemable rewards are offered. Results and session statistics are
          for practice only and reset when you leave this page.
        </p>
      </section>

      <div className="roulette-bottom-link section-shell">
        <Link href="/games">
          <ArrowLeft size={15} aria-hidden="true" />
          Return to all game concepts
        </Link>
      </div>
    </main>
  );
}