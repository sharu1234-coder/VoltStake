"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
} from "lucide-react";
import {
  createBaccaratShoe,
  dealBaccaratRound,
  getBaccaratCardValue,
  type BaccaratCard,
  type BaccaratOutcome,
  type BaccaratRound,
} from "@/lib/baccarat";

type SessionStats = {
  rounds: number;
  matches: number;
  playerResults: number;
  bankerResults: number;
  ties: number;
};

type CompletedRound = BaccaratRound & {
  prediction: BaccaratOutcome;
  matched: boolean;
  roundNumber: number;
};

type HistoryEntry = {
  roundNumber: number;
  prediction: BaccaratOutcome;
  outcome: BaccaratOutcome;
  playerTotal: number;
  bankerTotal: number;
  matched: boolean;
};

const EMPTY_STATS: SessionStats = {
  rounds: 0,
  matches: 0,
  playerResults: 0,
  bankerResults: 0,
  ties: 0,
};

const PREDICTION_OPTIONS: Array<{
  value: BaccaratOutcome;
  label: string;
  detail: string;
}> = [
  { value: "player", label: "PLAYER", detail: "Player hand has the higher total" },
  { value: "banker", label: "BANKER", detail: "Banker hand has the higher total" },
  { value: "tie", label: "TIE", detail: "Both hands have the same total" },
];

const SUIT_SYMBOLS: Record<BaccaratCard["suit"], string> = {
  spades: "♠",
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
};

const SUIT_NAMES: Record<BaccaratCard["suit"], string> = {
  spades: "Spades",
  hearts: "Hearts",
  diamonds: "Diamonds",
  clubs: "Clubs",
};

function outcomeLabel(outcome: BaccaratOutcome): string {
  return outcome.toUpperCase();
}

function PlayingCardView({ card }: { card: BaccaratCard }) {
  const isRed = card.suit === "hearts" || card.suit === "diamonds";
  const value = getBaccaratCardValue(card.rank);
  const accessibleRank = card.rank === "A" ? "Ace" : card.rank;

  return (
    <div
      className={`baccarat-card${isRed ? " baccarat-card--red" : ""}`}
      role="img"
      aria-label={`${accessibleRank} of ${SUIT_NAMES[card.suit]}, baccarat value ${value}`}
    >
      <span className="baccarat-card-corner">
        {card.rank}
        <span>{SUIT_SYMBOLS[card.suit]}</span>
      </span>
      <span className="baccarat-card-center">{SUIT_SYMBOLS[card.suit]}</span>
      <span className="baccarat-card-value">{value} <small>PTS</small></span>
      <span className="baccarat-card-corner baccarat-card-corner--bottom">
        {card.rank}
        <span>{SUIT_SYMBOLS[card.suit]}</span>
      </span>
    </div>
  );
}

function addRoundToStats(
  current: SessionStats,
  outcome: BaccaratOutcome,
  matched: boolean,
): SessionStats {
  return {
    rounds: current.rounds + 1,
    matches: current.matches + (matched ? 1 : 0),
    playerResults: current.playerResults + (outcome === "player" ? 1 : 0),
    bankerResults: current.bankerResults + (outcome === "banker" ? 1 : 0),
    ties: current.ties + (outcome === "tie" ? 1 : 0),
  };
}

export default function BaccaratPractice() {
  const [shoe, setShoe] = useState<BaccaratCard[]>([]);
  const [prediction, setPrediction] = useState<BaccaratOutcome | null>(null);
  const [round, setRound] = useState<CompletedRound | null>(null);
  const [stats, setStats] = useState<SessionStats>(EMPTY_STATS);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [statusMessage, setStatusMessage] = useState(
    "Choose Player, Banker or Tie, then deal a free practice round.",
  );

  const accuracy = stats.rounds > 0
    ? Math.round((stats.matches / stats.rounds) * 100)
    : 0;

  function dealNextRound() {
    if (!prediction) {
      setStatusMessage("Select a prediction before dealing the practice round.");
      return;
    }

    // A complete round uses at most six cards. Refresh before a round
    // whenever fewer than six cards remain in the eight-deck shoe.
    const activeShoe = shoe.length < 6 ? createBaccaratShoe() : shoe;
    const dealt = dealBaccaratRound(activeShoe);
    const matched = prediction === dealt.outcome;
    const roundNumber = stats.rounds + 1;

    const completedRound: CompletedRound = {
      ...dealt,
      prediction,
      matched,
      roundNumber,
    };

    setRound(completedRound);
    setShoe(dealt.remainingShoe);
    setStats((current) =>
      addRoundToStats(current, dealt.outcome, matched),
    );

    const historyEntry: HistoryEntry = {
      roundNumber,
      prediction,
      outcome: dealt.outcome,
      playerTotal: dealt.playerTotal,
      bankerTotal: dealt.bankerTotal,
      matched,
    };

    setHistory((current) => [historyEntry, ...current].slice(0, 6));

    setStatusMessage(
      `Round ${roundNumber} complete. ${outcomeLabel(dealt.outcome)} is the result. ${
        matched ? "Your prediction matched." : "Your prediction did not match."
      }`,
    );
  }

  function resetSession() {
    setShoe(createBaccaratShoe());
    setPrediction(null);
    setRound(null);
    setStats(EMPTY_STATS);
    setHistory([]);
    setStatusMessage("Fresh eight-deck shoe ready. Choose a prediction to begin.");
  }

  return (
    <main className="baccarat-page">
      <section className="baccarat-hero section-shell">
        <div className="baccarat-breadcrumb">
          <Link href="/games">
            <ArrowLeft size={15} aria-hidden="true" />
            Back to game lobby
          </Link>
          <span>/</span>
          <span>BACCARAT PRACTICE</span>
        </div>

        <div className="baccarat-title-row">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE CLASSIC CARD TABLE
            </div>
            <h1>
              BACCARAT <span>PRACTICE.</span>
            </h1>
            <p>
              Explore Punto Banco, follow the automatic drawing rules and
              understand how each hand reaches its final total.
            </p>
          </div>

          <div className="baccarat-no-stakes">
            <ShieldCheck size={16} aria-hidden="true" />
            NO WAGERS · NO PRIZES
          </div>
        </div>
      </section>

      <section
        className="baccarat-session section-shell"
        aria-label="Practice session statistics"
      >
        <div className="baccarat-session-heading">
          <span>YOUR PRACTICE SESSION</span>
          <span>
            <span className="baccarat-live-dot" />
            LOCAL SESSION ONLY
          </span>
          <button
            className="baccarat-reset"
            type="button"
            onClick={resetSession}
          >
            <RotateCcw size={13} aria-hidden="true" />
            Reset session
          </button>
        </div>

        <div className="baccarat-stats-grid">
          <div><span>ROUNDS</span><strong>{stats.rounds}</strong></div>
          <div><span>MATCHED</span><strong>{stats.matches}</strong></div>
          <div><span>PLAYER RESULTS</span><strong>{stats.playerResults}</strong></div>
          <div><span>BANKER RESULTS</span><strong>{stats.bankerResults}</strong></div>
          <div><span>TIES</span><strong>{stats.ties}</strong></div>
          <div><span>ACCURACY</span><strong>{accuracy}%</strong></div>
        </div>
      </section>

      <section className="baccarat-practice-layout section-shell">
        <div className="baccarat-table-card">
          <div className="baccarat-table-topline">
            <span>
              <Sparkles size={15} aria-hidden="true" />
              VOLTSTAKE PRACTICE TABLE
            </span>
            <span>PUNTO BANCO · EIGHT-DECK SHOE</span>
          </div>

          <div className="baccarat-table">
            <div className="baccarat-table-mark" aria-hidden="true">VS</div>

            <div className="baccarat-hands">
              <section className="baccarat-hand" aria-label="Player hand">
                <div className="baccarat-hand-heading">
                  <h2>PLAYER</h2>
                  <span>
                    {round ? `TOTAL ${round.playerTotal}` : "WAITING TO DEAL"}
                  </span>
                </div>
                <div
                  className="baccarat-cards"
                  role="group"
                  aria-label="Player hand cards"
                >
                  {round
                    ? round.playerCards.map((card) => (
                        <PlayingCardView key={card.id} card={card} />
                      ))
                    : <span className="baccarat-empty-cards">Cards will appear here</span>}
                </div>
              </section>

              <div className="baccarat-table-divider" aria-hidden="true">
                <span>VS</span>
              </div>

              <section className="baccarat-hand" aria-label="Banker hand">
                <div className="baccarat-hand-heading">
                  <h2>BANKER</h2>
                  <span>
                    {round ? `TOTAL ${round.bankerTotal}` : "WAITING TO DEAL"}
                  </span>
                </div>
                <div
                  className="baccarat-cards"
                  role="group"
                  aria-label="Banker hand cards"
                >
                  {round
                    ? round.bankerCards.map((card) => (
                        <PlayingCardView key={card.id} card={card} />
                      ))
                    : <span className="baccarat-empty-cards">Cards will appear here</span>}
                </div>
              </section>
            </div>

            <div className="baccarat-outcome" aria-label="Round result">
              {round ? (
                <>
                  <div>
                    <span>ROUND {round.roundNumber} RESULT</span>
                    <strong>{outcomeLabel(round.outcome)}</strong>
                  </div>
                  <div className={`baccarat-result-pill baccarat-result-pill--${round.outcome}`}>
                    {outcomeLabel(round.outcome)}
                  </div>
                  <span className={round.matched ? "baccarat-match" : "baccarat-no-match"}>
                    {round.matched ? "PREDICTION MATCHED" : "PREDICTION NOT MATCHED"}
                  </span>
                </>
              ) : (
                <div className="baccarat-result-empty">
                  <span>ROUND RESULT</span>
                  <strong>READY FOR PRACTICE</strong>
                </div>
              )}
            </div>
          </div>

          {round && (
            <section className="baccarat-explanation" aria-label="Round explanation">
              <div className="baccarat-explanation-heading">
                <CheckCircle2 size={15} aria-hidden="true" />
                HOW THIS ROUND PLAYED OUT
              </div>
              <ol>
                {round.notes.map((note, index) => (
                  <li key={`${round.roundNumber}-${index}`}>{note}</li>
                ))}
              </ol>
            </section>
          )}
        </div>

        <aside className="baccarat-controls-card" aria-label="Practice controls">
          <div className="baccarat-control-heading">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              MAKE A PREDICTION
            </div>
            <h2>CHOOSE YOUR <span>OUTCOME.</span></h2>
            <p>
              Select which hand you think will finish with the higher total,
              or choose a tie.
            </p>
          </div>

          <div
            className="baccarat-prediction-options"
            role="group"
            aria-label="Baccarat prediction options"
          >
            {PREDICTION_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                className={[
                  "baccarat-prediction",
                  `baccarat-prediction--${option.value}`,
                  prediction === option.value ? "is-selected" : "",
                ].filter(Boolean).join(" ")}
                aria-label={`Predict ${option.label}`}
                aria-pressed={prediction === option.value}
                onClick={() => setPrediction(option.value)}
              >
                <strong>{option.label}</strong>
                <span>{option.detail}</span>
              </button>
            ))}
          </div>

          <div className="baccarat-selection-summary">
            <Trophy size={15} aria-hidden="true" />
            <span>
              Selected prediction:{" "}
              <strong>{prediction ? outcomeLabel(prediction) : "NONE"}</strong>
            </span>
          </div>

          <button
            className="baccarat-deal-button"
            type="button"
            onClick={dealNextRound}
            disabled={!prediction}
          >
            {round ? "Deal Next Practice Round" : "Deal Practice Round"}
            <Sparkles size={16} aria-hidden="true" />
          </button>

          <div className="baccarat-shoe-info">
            <span>SHOE STATUS</span>
            <strong>{shoe.length} / 416 CARDS REMAINING</strong>
            <div className="baccarat-shoe-track">
              <span style={{ width: `${(shoe.length / 416) * 100}%` }} />
            </div>
            <p>
              A fresh eight-deck shoe is prepared automatically when fewer
              than six cards remain.
            </p>
          </div>

          <p className="baccarat-status" role="status" aria-live="polite">
            {statusMessage}
          </p>
        </aside>
      </section>

      <section className="baccarat-history section-shell">
        <div className="baccarat-history-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              SESSION RECORD
            </div>
            <h2>RECENT <span>ROUNDS.</span></h2>
          </div>
          <span>{history.length} OF 6 RECENT ROUNDS</span>
        </div>

        {history.length > 0 ? (
          <div className="baccarat-history-list">
            {history.map((entry) => (
              <article className="baccarat-history-row" key={entry.roundNumber}>
                <span className="baccarat-history-number">
                  #{String(entry.roundNumber).padStart(2, "0")}
                </span>
                <div>
                  <strong>{outcomeLabel(entry.outcome)}</strong>
                  <span>
                    Player {entry.playerTotal} · Banker {entry.bankerTotal}
                  </span>
                </div>
                <span className="baccarat-history-prediction">
                  PREDICTED {outcomeLabel(entry.prediction)}
                </span>
                <span className={entry.matched ? "baccarat-history-match" : "baccarat-history-miss"}>
                  {entry.matched ? "MATCHED" : "NOT MATCHED"}
                </span>
              </article>
            ))}
          </div>
        ) : (
          <p className="baccarat-history-empty">
            Your completed practice rounds will appear here.
          </p>
        )}
      </section>

      <section className="baccarat-rules section-shell">
        <div className="baccarat-rules-heading">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            QUICK REFERENCE
          </div>
          <h2>UNDERSTAND <span>BACCARAT.</span></h2>
        </div>

        <div className="baccarat-rules-grid">
          <article>
            <span>01</span>
            <h3>Card values</h3>
            <p>Ace is 1. Cards 2–9 keep their value. Tens and face cards count as zero.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Hand totals</h3>
            <p>Only the last digit of the card-value sum counts. A total of 15 becomes 5.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Natural 8 or 9</h3>
            <p>If either initial two-card hand totals 8 or 9, no third cards are drawn.</p>
          </article>
          <article>
            <span>04</span>
            <h3>Third cards</h3>
            <p>Player draws on 0–5 and stands on 6–7. Banker follows the fixed third-card table.</p>
          </article>
        </div>

        <p className="baccarat-practice-disclaimer">
          VoltStake is a free social-play simulator. No real-money activity,
          wagers, deposits, withdrawals, cash prizes, purchasable credits or
          redeemable rewards are offered. Predictions and session statistics
          are for practice only and reset when you leave this page.
        </p>
      </section>

      <div className="baccarat-bottom-link section-shell">
        <Link href="/games">
          <ArrowLeft size={15} aria-hidden="true" />
          Return to all game concepts
        </Link>
      </div>
    </main>
  );
}