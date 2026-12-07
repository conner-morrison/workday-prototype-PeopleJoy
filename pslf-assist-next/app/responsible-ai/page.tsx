import type { Metadata } from "next";
import { AI_NEVER, RAI } from "@/lib/data";

export const metadata: Metadata = { title: "Responsible AI" };

export default function ResponsibleAiPage() {
  return (
    <section aria-label="Responsible AI">
      <h2>Responsible AI attestation, drafted from the design, not boilerplate</h2>
      <p className="lede">
        Your one-pager says &ldquo;AI-assisted review&rdquo; and &ldquo;completed without anyone touching a form.&rdquo; Reviewers will read those together. Here is how I&apos;d describe the AI so the human review is clear and the value is still obvious.
      </p>
      <div className="grid2" data-tour="rai-attestation">
        {RAI.map(([h, t]) => (
          <div key={h} className="card"><h3>{h}</h3><p style={{ marginTop: 8 }}>{t}</p></div>
        ))}
      </div>
      <div className="card mt" data-tour="ai-never">
        <h3>What the AI never does</h3>
        <div className="grid3" style={{ marginTop: 8 }}>
          {AI_NEVER.map((t) => <div key={t} className="ck"><span className="chip bad">Never</span><p>{t}</p></div>)}
        </div>
      </div>
    </section>
  );
}
