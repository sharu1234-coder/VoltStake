import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import GameLobby from "@/components/game-lobby";

export const metadata: Metadata = {
  title: "Game Lobby",
  description:
    "Explore VoltStake's casino-inspired social game concepts. Free virtual credits only; no monetary value, purchases, transfers, redemptions or cash prizes.",
};

export default function GamesPage() {
  return (
    <main id="top" className="games-page">
      <SiteHeader active="games" />

      <section className="lobby-hero section-shell">
        <div className="lobby-hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            YOUR NEXT GAME NIGHT STARTS HERE
          </div>
          <h1>FIND YOUR NEXT <span>FAVOURITE.</span></h1>
          <p>
            Explore a growing collection of casino-inspired social game concepts,
            brought together in one carefully curated lobby.
          </p>
          <div className="lobby-hero-facts">
            <span><strong>12</strong> game concepts</span>
            <span><strong>5</strong> categories</span>
            <span><strong>Free</strong> social play</span>
          </div>
        </div>

        <div className="lobby-hero-visual" aria-hidden="true">
          <div className="lobby-hero-orbit lobby-hero-orbit--outer" />
          <div className="lobby-hero-orbit lobby-hero-orbit--inner" />
          <div className="lobby-hero-monogram">V<span>S</span></div>
          <div className="lobby-hero-visual-caption">
            <span>THE VOLTSTAKE COLLECTION</span>
            <strong>PLAY. DISCOVER. ENJOY.</strong>
          </div>
          <span className="lobby-hero-corner lobby-hero-corner--top">EST. 2026</span>
          <span className="lobby-hero-corner lobby-hero-corner--bottom">SOCIAL PLAY ONLY</span>
        </div>
      </section>

      <GameLobby />

      <section className="lobby-disclaimer section-shell">
        <span className="lobby-disclaimer-mark">i</span>
        <p>
          VoltStake is designed for free social entertainment. Virtual credits have
          no monetary value and cannot be bought, transferred, redeemed or exchanged
          for cash or prizes. No real-money gambling is offered.
        </p>
      </section>

      <SiteFooter />
    </main>
  );
}