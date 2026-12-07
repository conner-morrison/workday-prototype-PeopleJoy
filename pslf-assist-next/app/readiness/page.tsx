import type { Metadata } from "next";
import Checklist from "@/components/Checklist";

export const metadata: Metadata = { title: "Submission checklist" };

export default function ReadinessPage() {
  return (
    <section aria-label="Submission checklist">
      <h2>Submission checklist: complete before review, not during it</h2>
      <p className="lede">Reviewers expect configuration, documentation and the AI material to be finished at submission. Tick items as we go; progress is saved in this browser.</p>
      <Checklist />
    </section>
  );
}
