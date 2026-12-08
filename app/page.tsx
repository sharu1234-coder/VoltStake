import {
  ArrowRight,
  ArrowUpRight,
  CircleDot,
  Crown,
  Gem,
  ShieldCheck,
  Sparkles,
  Spade,
  Trophy,
  Zap,
} from "lucide-react";

const games = [
  {
    number: "01",
    name: "Slots",
    category: "REELS & SPINS",
    description: "Discover original reel experiences and beautifully crafted themes.",
    icon: Sparkles,
    style: "slots",
    tag: "QUICK PLAY",
  },
  {
    number: "02",
    name: "Blackjack",
    category: "TABLE CLASSICS",
    description: "A timeless card experience built around strategy and decisions.",
    icon: Spade,
    style: "blackjack",
    tag: "CLASSIC",
  },
  {
    number: "03",
    name: "Roulette",
    category: "TABLE CLASSICS",
    description: "Explore an elegant, immersive wheel experience.",
    icon: CircleDot,
    style: "roulette",
    tag: "TABLE GAME",
  },
  {
    number: "04",
    name: "Poker",
    category: "CARD GAMES",
    description: "Test your decisions in thoughtfully designed poker rooms.",
    icon: Spade,
    style: "poker",
    tag: "STRATEGY",
  },
  {
    number: "05",
    name: "Baccarat",
    category: "TABLE CLASSICS",
    description: "A refined classic with a clean and cinematic presentation.",
    icon: Gem,
    style: "baccarat",
    tag: "CLASSIC",
  },
  {
    number: "06",
    name: "Sic Bo",
    category: "DICE GAMES",
    description: "Experience a traditional dice game in a modern setting.",
    icon: Trophy,
    style: "sicbo",
    tag: "DICE",
  },
];

const pillars = [
  {
    icon: ShieldCheck,
    title: "Fair by design",
    description:
      "Transparent rules, server-controlled game logic and auditable virtual-credit records.",
  },
  {
    icon: Gem,
    title: "Premium experience",
    description:
      "Thoughtful details, carefully crafted interfaces and a consistent design language.",
  },
  {
    icon: Trophy,
    title: "Play together",
    description:
      "A foundation for achievements, friendly competition and community experiences.",
  },
];

export default function Home() {
  return (
    <main id="top">
      <div className="announcement">
        <span className="announcement-dot" />
        THE VOLTSTAKE EXPERIENCE
        <span className="announcement-divider">/</span>
        SOCIAL PLAY · VIRTUAL CREDITS ONLY
      </div>

      <header className="site-header">
        <a href="#top" className="brand" aria-label="VoltStake home">
          <span className="brand-symbol">
            <Zap size={23} fill="currentColor" strokeWidth={1.8} />
          </span>
          <span className="brand-name">VOLT<span>STAKE</span></span>
        </a>

        <nav className="main-nav" aria-label="Main navigation">
          <a className="active" href="#top">Home</a>
          <a href="#games">Game lobby</a>
          <a href="#experience">Experience</a>
          <a href="#about">Our vision</a>
        </nav>

        <div className="header-actions">
          <a href="#games" className="header-login">Explore games</a>
          <a href="#preview" className="header-cta">
            Discover VoltStake <ArrowUpRight size={16} />
          </a>
        </div>
      </header>

      <section className="hero section-shell">
        <div className="hero-copy">
          <div className="eyebrow">
            <span className="eyebrow-line" />
            A NEW KIND OF GAME NIGHT
          </div>

          <h1>
            PLAY THE
            <br />
            NIGHT <span>DIFFERENTLY.</span>
          </h1>

          <p className="hero-description">
            Step into a world of beautifully crafted casino-inspired games.
            Discover your next favourite experience, enjoy the atmosphere and
            make every moment count.
          </p>

          <div className="hero-actions">
            <a href="#games" className="primary-button">
              Explore the lobby <ArrowUpRight size={18} />
            </a>
            <a href="#experience" className="secondary-button">
              Discover the experience <ArrowRight size={17} />
            </a>
          </div>

          <div className="hero-assurance">
            <ShieldCheck size={16} />
            <span>FREE SOCIAL PLAY</span>
            <span className="assurance-separator">·</span>
            <span>VIRTUAL CREDITS ONLY</span>
          </div>
        </div>

        <div className="hero-art" aria-label="VoltStake original gaming artwork">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-glow" />

          <div className="floating-label label-top">
            <span className="mini-dot" />
            <span>WELCOME TO VOLTSTAKE</span>
          </div>

          <div className="central-emblem">
            <div className="emblem-ring">
              <div className="emblem-core">
                <Zap size={70} fill="currentColor" strokeWidth={1.2} />
              </div>
            </div>
            <div className="emblem-caption">THE VOLTSTAKE SIGNATURE</div>
          </div>

          <div className="floating-card floating-card-left">
            <span className="card-symbol red-symbol">♦</span>
            <span className="card-number">A</span>
            <span className="card-caption">THE CLASSICS</span>
          </div>

          <div className="floating-card floating-card-right">
            <span className="card-symbol">♠</span>
            <span className="card-number">K</span>
            <span className="card-caption">THE EXPERIENCE</span>
          </div>

          <div className="floating-label label-bottom">
            <Sparkles size={15} />
            ORIGINAL. IMMERSIVE. VOLTSTAKE.
          </div>
        </div>
      </section>

      <section className="trust-strip">
        <div className="trust-item">
          <span className="trust-icon"><ShieldCheck size={19} /></span>
          <div>
            <strong>PLAY-ONLY ECONOMY</strong>
            <span>Free virtual credits</span>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon"><Gem size={19} /></span>
          <div>
            <strong>CRAFTED WITH DETAIL</strong>
            <span>Original game experiences</span>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon"><Trophy size={19} /></span>
          <div>
            <strong>PLAY YOUR WAY</strong>
            <span>Social gaming vision</span>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon"><Crown size={19} /></span>
          <div>
            <strong>BUILT TO STAND OUT</strong>
            <span>A distinctive identity</span>
          </div>
        </div>
      </section>

      <section className="games-section section-shell" id="games">
        <div className="section-heading">
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE COLLECTION
            </div>
            <h2>ENTER THE <span>GAME ROOM.</span></h2>
            <p>
              A growing collection of casino-inspired experiences,
              designed to bring classic game formats to life.
            </p>
          </div>
          <a href="#preview" className="text-link">
            Our game vision <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="game-grid">
          {games.map((game) => {
            const GameIcon = game.icon;

            return (
              <a
                href="#preview"
                className={`game-card game-${game.style}`}
                key={game.number}
                aria-label={`${game.name}: currently in development`}
              >
                <div className="game-art">
                  <span className="game-number">{game.number}</span>
                  <span className="game-tag">{game.tag}</span>
                  <div className="game-graphic">
                    <GameIcon size={65} strokeWidth={1.15} />
                  </div>
                  <span className="game-graphic-word">{game.name.toUpperCase()}</span>
                </div>
                <div className="game-info">
                  <div>
                    <span className="game-category">{game.category}</span>
                    <h3>{game.name}</h3>
                    <p>{game.description}</p>
                  </div>
                  <span className="game-arrow"><ArrowUpRight size={19} /></span>
                </div>
                <div className="development-label">IN DEVELOPMENT</div>
              </a>
            );
          })}
        </div>

        <div className="games-footnote">
          <Sparkles size={16} />
          <span>MORE ORIGINAL EXPERIENCES ARE ON THE WAY.</span>
        </div>
      </section>

      <section className="experience-section" id="experience">
        <div className="experience-inner section-shell">
          <div className="experience-copy">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE VOLTSTAKE STANDARD
            </div>
            <h2>MORE THAN A GAME.<br /><span>A WHOLE EXPERIENCE.</span></h2>
            <p>
              Every detail should feel intentional. From the first impression
              to the smallest interaction, we are creating a platform with
              its own personality.
            </p>
            <a href="#about" className="primary-button">
              Discover our vision <ArrowRight size={17} />
            </a>
          </div>

          <div className="pillar-grid">
            {pillars.map((pillar) => {
              const PillarIcon = pillar.icon;
              return (
                <div className="pillar-card" key={pillar.title}>
                  <span className="pillar-icon"><PillarIcon size={23} /></span>
                  <h3>{pillar.title}</h3>
                  <p>{pillar.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="preview-section section-shell" id="preview">
        <div className="preview-panel">
          <div className="preview-orb" />
          <div className="preview-content">
            <div className="eyebrow">
              <span className="eyebrow-line" />
              THE JOURNEY STARTS HERE
            </div>
            <h2>THE NEXT CHAPTER<br /><span>IS BEING BUILT.</span></h2>
            <p>
              VoltStake is currently under development. The game lobby,
              player accounts and interactive experiences are being
              developed in stages.
            </p>
            <a href="#games" className="primary-button">
              Explore the collection <ArrowRight size={17} />
            </a>
          </div>
          <div className="preview-mark">
            <Zap size={105} fill="currentColor" strokeWidth={1} />
            <span>VOLTSTAKE</span>
          </div>
        </div>
      </section>

      <section className="about-section section-shell" id="about">
        <div className="about-heading">
          <span className="eyebrow-line" />
          <span>OUR PRINCIPLES</span>
        </div>
        <div className="about-copy">
          <h2>BUILT WITH INTENTION.<br /><span>DESIGNED FOR EVERY DETAIL.</span></h2>
          <p>
            Our vision is to build a beautiful, transparent social gaming
            environment where entertainment, thoughtful design and
            responsible play come first.
          </p>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-main">
          <a href="#top" className="brand">
            <span className="brand-symbol">
              <Zap size={21} fill="currentColor" />
            </span>
            <span className="brand-name">VOLT<span>STAKE</span></span>
          </a>
          <span className="footer-motto">A DIFFERENT KIND OF GAME NIGHT.</span>
          <a href="#top" className="back-top">
            Back to top <ArrowUpRight size={16} />
          </a>
        </div>
        <div className="footer-bottom">
          <span>© 2026 VOLTSTAKE. ALL RIGHTS RESERVED.</span>
          <span>SOCIAL GAMING · FREE VIRTUAL CREDITS · NO CASH VALUE</span>
        </div>
        <p className="footer-disclaimer">
          VoltStake is an entertainment-focused social gaming concept.
          Virtual credits have no monetary value and cannot be purchased,
          transferred, redeemed or exchanged for prizes. No real-money
          gambling is offered.
        </p>
      </footer>
    </main>
  );
}

