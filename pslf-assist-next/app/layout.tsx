import type { Metadata, Viewport } from "next";
import { Roboto } from "next/font/google";
import Tabs from "@/components/Tabs";
import TavusAgent from "@/components/TavusAgent";
import "./globals.css";

const roboto = Roboto({ subsets: ["latin"], weight: ["400", "500", "700", "900"], variable: "--font-roboto", display: "swap" });

export const metadata: Metadata = {
  title: { default: "PSLF Assist Concept", template: "%s · PSLF Assist Concept" },
  description: "A working concept of a Workday Extend app for PSLF employment certification.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={roboto.variable}>
      <body>
        <header className="top">
          <div className="wrap">
            <div className="row">
              <div>
                <h1>PSLF Assist, working concept</h1>
                <p>A clickable concept of PeopleJoy&apos;s Workday Extend app, from your one-pager: how it would run, how it&apos;s secured, and how it gets through partner review.</p>
              </div>
              <div className="by"><b>Zachary Wing</b>Prepared for Emeka and Femi · Dec 2026</div>
            </div>
            <Tabs />
          </div>
        </header>
        <main className="wrap">{children}</main>
        <footer className="wrap">
          Concept prototype by Zachary Wing for a PeopleJoy discussion. All people, employers and records are fictional sample data. PSLF rule details are from public sources (Federal Register, Oct 31 2025 final rule; studentaid.gov employer guidance) and would be confirmed against current FSA guidance before build. Workday and Workday Extend are trademarks of Workday, Inc.; this concept is not affiliated with or endorsed by Workday.
        </footer>
        <TavusAgent />
      </body>
    </html>
  );
}
