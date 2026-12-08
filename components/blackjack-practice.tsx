"use client";

import { useState } from "react";
import { ArrowLeft, Check, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import Link from "next/link";
import {
  calculateHandValue,
  createEmptyRound,
  dealPracticeRound,
  hitPracticeRound,
  standPracticeRound,
  type PlayingCard,
  type RoundOutcome,
} from "@/lib/blackjack";

type SessionStats = {
  hands: number;
  wins: number;
  losses: number;
  ties: number;
};

const EMPTY_STATS: SessionStats = { hands: 0, wins: 0, losses: 0, ties: 0 };

const SUIT_SYMBOLS: Record<PlayingCard["suit"], string> = {
  spades: "♠",
  hearts: "♥",
  diamonds: "♦",
  clubs: "♣",
};

const OUTCOME_COPY: Record<RoundOutcome, string> = {
  blackjack: "Natural blackjack. You win this practice hand.",
  "player-win": "You win this practice hand.",
  "dealer-win": "The dealer wins this practice hand.",
  push: "Push. This practice hand is a tie.",
};

function PlayingCardView({ card, faceDown = false }: { card?: PlayingCard; faceDown?: boolean }) {
  if (faceDown || !card) {
    return (
      <div className="blackjack-card blackjack-card--back" role="img" aria-label="Dealer face-down card">
        <span>VS</span>
      </div>
    );
  }

  const redSuit = card.suit === "hearts" || card.suit === "diamonds";
  const symbol = SUIT_SYMBOLS[card.suit];
  const accessibleRank = card.rank === "A" ? "Ace" : card.rank;
  const accessibleSuit = card.suit.charAt(0).toUpperCase() + card.suit.slice(1);

  return (
    <div
      className={`blackjack-card${redSuit ? " blackjack-card--red" : ""}`}
      role="img"
      aria-label={`${accessibleRank} of ${accessibleSuit}`}
    >
      <span className="blackjack-card-corner">{card.rank}<span>{symbol}</span></span>
      <span className="blackjack-card-center">{symbol}</span>
      <span className="blackjack-card-corner blackjack-card-corner--bottom">{card.rank}<span>{symbol}</span></span>
    </div>
  );
}

function addOutcomeToStats(current: SessionStats, outcome: RoundOutcome): SessionStats {
  return {
    hands: current.hands + 1,
    wins: current.wins + (outcome === "blackjack" || outcome === "player-win" ? 1 : 0),
    losses: current.losses + (outcome === "dealer-win" ? 1 : 0),
    ties: current.ties + (outcome === "push" ? 1 : 0),
  };
}

export default function BlackjackPractice() {
  const [round, setRound] = useState(createEmptyRound);
  const [stats, setStats] = useState(EMPTY_STATS);

  function applyRound(nextRound: ReturnType<typeof dealPracticeRound>) {
    setRound(nextRound);
    const outcome = nextRound.outcome;
    if (outcome) {
      setStats((current) => addOutcomeToStats(current, outcome));
    }
  }

  function dealNextHand() {
    applyRound(dealPracticeRound(round.deck));
  }

  function hit() {
    const nextRound = hitPracticeRound(round);
    setRound(nextRound);
    const outcome = nextRound.outcome;
    if (outcome) {
      setStats((current) => addOutcomeToStats(current, outcome));
    }
  }

  function stand() {
    const nextRound = standPracticeRound(round);
    setRound(nextRound);
    const outcome = nextRound.outcome;
    if (outcome) {
      setStats((current) => addOutcomeToStats(current, outcome));
    }
  }

  const dealerHidden = round.phase === "player-turn";
  const dealerVisibleTotal = dealerHidden
    ? calculateHandValue(round.dealerCards.slice(0, 1)).total
    : calculateHandValue(round.dealerCards).total;
  const playerTotal = calculateHandValue(round.playerCards).total;

  const statusMessage = round.phase === "ready"
    ? "The table is ready. Deal a practice hand when you are ready."
    : round.phase === "player-turn"
      ? "Your turn. Choose Hit to draw a card or Stand to hold your hand."
      : round.outcome
        ? OUTCOME_COPY[round.outcome]
        : "Practice hand complete.";

  return (
    <main className="blackjack-page">
      <section className="blackjack-hero section-shell">
        <div className="blackjack-breadcrumb">
          <Link href="/games"><ArrowLeft size={15} /> Back to game lobby</Link>
          <span> / </span>
          <span>BLACKJACK PRACTICE</span>
        </div>
        <div className="blackjack-title-row">
          <div>
            <div className="eyebrow"><span className="eyebrow-line" /> THE CLASSIC TABLE</div>
            <h1>BLACKJACK <span>PRACTICE.</span></h1>
            <p>Learn the flow, make decisions and practise at your own pace.</p>
          </div>
          <div className="blackjack-no-stakes"><ShieldCheck size={16} /> NO STAKES · NO PRIZES</div>
        </div>
      </section>

      <section className="blackjack-session section-shell" aria-label="Practice session statistics">
        <div className="blackjack-session-heading">
          <span>YOUR PRACTICE SESSION</span>
          <span><span className="blackjack-live-dot" /> LOCAL SESSION ONLY</span>
        </div>
        <div className="blackjack-stats-grid">
          <div><span>HANDS PLAYED</span><strong>{stats.hands}</strong></div>
          <div><span>PLAYER WINS</span><strong>{stats.wins}</strong></div>
          <div><span>DEALER WINS</span><strong>{stats.losses}</strong></div>
          <div><span>TIES</span><strong>{stats.ties}</strong></div>
        </div>
      </section>

      <section className="blackjack-table-section section-shell">
        <div className="blackjack-table-topline">
          <span><Sparkles size={15} /> VOLTSTAKE PRACTICE TABLE</span>
          <span>ONE PLAYER · ONE DEALER</span>
        </div>

        <div className="blackjack-table">
          <div className="blackjack-table-mark" aria-hidden="true">VS</div>

          <div className="blackjack-hand blackjack-hand--dealer">
            <div className="blackjack-hand-heading">
              <h2>DEALER</h2>
              <span>{round.dealerCards.length ? `SHOWING ${dealerVisibleTotal}` : "WAITING TO DEAL"}</span>
            </div>
            <div className="blackjack-cards" role="group" aria-label="Dealer hand">
              {round.dealerCards.map((card, index) => (
                <PlayingCardView
                  key={card.id}
                  card={card}
                  faceDown={dealerHidden && index === 1}
                />
              ))}
              {round.phase === "ready" && <span className="blackjack-empty-cards">Cards will appear here</span>}
            </div>
          </div>

          <div className="blackjack-table-divider"><span>✦</span></div>

          <div className="blackjack-hand blackjack-hand--player">
            <div className="blackjack-hand-heading">
              <h2>YOUR HAND</h2>
              <span>{round.playerCards.length ? `TOTAL ${playerTotal}` : "YOUR TURN STARTS HERE"}</span>
            </div>
            <div className="blackjack-cards" role="group" aria-label="Your hand">
              {round.playerCards.map((card) => <PlayingCardView key={card.id} card={card} />)}
              {round.phase === "ready" && <span className="blackjack-empty-cards">Your cards will appear here</span>}
            </div>
          </div>

          <div className="blackjack-status" role="status" aria-live="polite">
            <span className="blackjack-status-indicator" />
            {statusMessage}
          </div>
        </div>

        <div className="blackjack-actions">
          {round.phase === "ready" && (
            <button className="blackjack-button blackjack-button--primary" type="button" onClick={dealNextHand}>
              Deal Practice Hand <Sparkles size={16} />
            </button>
          )}
          {round.phase === "player-turn" && (
            <>
              <button className="blackjack-button blackjack-button--primary" type="button" onClick={hit}>
                Hit <span className="blackjack-button-hint">DRAW A CARD</span>
              </button>
              <button className="blackjack-button blackjack-button--secondary" type="button" onClick={stand}>
                Stand <Check size={15} />
              </button>
            </>
          )}
          {round.phase === "complete" && (
            <button className="blackjack-button blackjack-button--primary" type="button" onClick={dealNextHand}>
              New Practice Hand <RotateCcw size={15} />
            </button>
          )}
        </div>
      </section>

      <section className="blackjack-rules section-shell">
        <div className="blackjack-rules-heading">
          <div className="eyebrow"><span className="eyebrow-line" /> QUICK REFERENCE</div>
          <h2>HOW TO <span>PLAY.</span></h2>
        </div>
        <div className="blackjack-rules-grid">
          <article><span>01</span><h3>Reach 21</h3><p>Try to finish closer to 21 than the dealer, without going over.</p></article>
          <article><span>02</span><h3>Card values</h3><p>Number cards keep their value. J, Q and K count as 10. An Ace counts as 1 or 11.</p></article>
          <article><span>03</span><h3>Hit or stand</h3><p>Hit to draw another card. Stand to keep your current total.</p></article>
          <article><span>04</span><h3>Dealer rule</h3><p>The dealer draws below 17 and stands on every 17, including soft 17.</p></article>
        </div>
        <p className="blackjack-practice-disclaimer">
          This is a free practice simulator. There are no wagers, balances, purchasable credits,
          cash prizes or withdrawals. Session results are shown for practice only and reset when you leave the page.
        </p>
      </section>

      <div className="blackjack-bottom-link section-shell">
        <Link href="/games"><ArrowLeft size={15} /> Return to all game concepts</Link>
      </div>
    </main>
  );
}