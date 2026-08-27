import type { Metadata } from "next";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import SmoothScroll from "@/components/SmoothScroll";
import Cursor from "@/components/Cursor";
import RevealObserver from "@/components/RevealObserver";
import StoreGate from "@/components/StoreGate";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Campus Circular — From Ownership to Access",
  description:
    "A single-campus lending platform. Discover, borrow, hand over, return and settle shared resources — with trust, condition tracking and a full custody lifecycle.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body>
        <StoreGate>
          <SmoothScroll />
          <Cursor />
          <RevealObserver />
          <Header />
          <main className="min-h-[70vh]">{children}</main>
          <Footer />
        </StoreGate>
      </body>
    </html>
  );
}
