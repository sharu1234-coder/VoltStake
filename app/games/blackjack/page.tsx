import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import BlackjackPractice from "@/components/blackjack-practice";

export const metadata: Metadata = {
  title: "Blackjack Practice",
  description:
    "Practise a classic blackjack hand in VoltStake's free social simulator. No wagers, credits, cash prizes or withdrawals.",
};

export default function BlackjackPracticePage() {
  return (
    <>
      <SiteHeader active="games" />
      <BlackjackPractice />
      <SiteFooter />
    </>
  );
}