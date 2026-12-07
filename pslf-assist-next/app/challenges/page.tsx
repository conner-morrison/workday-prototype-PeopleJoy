import type { Metadata } from "next";
import { RISKS } from "@/lib/data";

export const metadata: Metadata = { title: "Challenges" };

export default function ChallengesPage() {
  return (
    <section aria-label="Challenges">
      <h2>Problems I&apos;d plan for before writing a page</h2>
      <p className="lede">From the PSLF rules, Workday&apos;s partner process and how HR data really looks in hospitals. Each has a design answer already in this concept.</p>
      <div className="card risk" data-tour="risks">
        {RISKS.map(([problem, answer]) => (
          <div key={problem} className="rk"><b>{problem}</b><span>{answer}</span></div>
        ))}
      </div>
    </section>
  );
}
