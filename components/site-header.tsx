import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

type SiteHeaderProps = {
  active: "home" | "games";
};

export function SiteHeader({ active }: SiteHeaderProps) {
  return (
    <>
      <div className="announcement">
        <span className="announcement-dot" />
        THE VOLTSTAKE EXPERIENCE
        <span className="announcement-divider">/</span>
        SOCIAL PLAY · VIRTUAL CREDITS ONLY
      </div>

      <header className="site-header">
        <Link href="/#top" className="brand" aria-label="VoltStake home">
          <span className="brand-symbol">
            <Zap size={23} fill="currentColor" strokeWidth={1.8} />
          </span>
          <span className="brand-name">VOLT<span>STAKE</span></span>
        </Link>

        <nav className="main-nav" aria-label="Main navigation">
          <Link
            className={active === "home" ? "active" : undefined}
            aria-current={active === "home" ? "page" : undefined}
            href="/"
          >
            Home
          </Link>
          <Link
            className={active === "games" ? "active" : undefined}
            aria-current={active === "games" ? "page" : undefined}
            href="/games"
          >
            Game lobby
          </Link>
          <Link href="/#experience">Experience</Link>
          <Link href="/#about">Our vision</Link>
        </nav>

        <div className="header-actions">
          <Link href="/games" className="header-login">Explore games</Link>
          <Link href="/#preview" className="header-cta">
            Discover VoltStake <ArrowUpRight size={16} />
          </Link>
        </div>
      </header>
    </>
  );
}