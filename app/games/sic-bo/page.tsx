import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import SicBoPractice from "@/components/sic-bo-practice";

export const metadata: Metadata = {
  title: "Sic Bo Practice",
  description:
    "Explore three-dice Sic Bo combinations in VoltStake's free practice simulator. No wagers, real-money activity, cash prizes or withdrawals.",
};

export default function SicBoPracticePage() {
  return (
    <>
      <SiteHeader active="games" />
      <SicBoPractice />
      <SiteFooter />
    </>
  );
}