import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import RoulettePractice from "@/components/roulette-practice";

export const metadata: Metadata = {
  title: "European Roulette Practice",
  description:
    "Explore a single-zero European roulette wheel in VoltStake's free social simulator. No wagers, real-money activity, cash prizes or withdrawals.",
};

export default function RoulettePracticePage() {
  return (
    <>
      <SiteHeader active="games" />
      <RoulettePractice />
      <SiteFooter />
    </>
  );
}