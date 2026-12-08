import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import BaccaratPractice from "@/components/baccarat-practice";

export const metadata: Metadata = {
  title: "Baccarat Practice",
  description:
    "Learn Punto Banco in VoltStake's free baccarat practice simulator. No wagers, real-money activity, cash prizes or withdrawals.",
};

export default function BaccaratPracticePage() {
  return (
    <>
      <SiteHeader active="games" />
      <BaccaratPractice />
      <SiteFooter />
    </>
  );
}