import type { Metadata } from "next";
import { PHASES, QUESTIONS } from "@/lib/data";

export const metadata: Metadata = { title: "Working together" };

export default function PlanPage() {
  return (
    <section aria-label="Working together">
      <h2>Eight weeks to submission, with a decision gate every phase</h2>
      <p className="lede">A proposed sequence to agree on at kickoff. Every phase ends with something you can click in a sandbox tenant and a decision for Femi to sign off.</p>
      <div className="card" data-tour="phases">
        {PHASES.map(([when, title, detail, gate]) => (
          <div key={title} className="ph">
            <div className="when">{title}<span>{when}</span></div>
            <div>{detail}<div className="gate">{gate}</div></div>
          </div>
        ))}
      </div>
      <div className="grid3 mt">
        <div className="card" data-tour="weekly-routine"><h3>Every week</h3><ul className="plain"><li>Live demo in the sandbox</li><li>Written status on Friday: done, next, blocked</li><li>Decision log updated, so nothing lives only in a call</li></ul></div>
        <div className="card"><h3>What you own</h3><ul className="plain"><li>Every component, doc and diagram, in your repository from day one</li><li>The checklist, reusable for your next Extend app and each release</li></ul></div>
        <div className="card" data-tour="questions"><h3>Questions for Thursday</h3><ul className="plain">{QUESTIONS.map((q) => <li key={q}>{q}</li>)}</ul></div>
      </div>
    </section>
  );
}
