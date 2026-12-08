import Link from "next/link";
import { ArrowUpRight, Zap } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <Link href="/#top" className="brand" aria-label="VoltStake home">
          <span className="brand-symbol">
            <Zap size={21} fill="currentColor" />
          </span>
          <span className="brand-name">VOLT<span>STAKE</span></span>
        </Link>
        <span className="footer-motto">A DIFFERENT KIND OF GAME NIGHT.</span>
        <Link href="/#top" className="back-top">
          Back to top <ArrowUpRight size={16} />
        </Link>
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
  );
}