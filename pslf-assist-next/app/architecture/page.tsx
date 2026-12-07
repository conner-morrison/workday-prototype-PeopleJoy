import type { Metadata } from "next";
import ArchitectureDiagram from "@/components/ArchitectureDiagram";
import { COMPONENTS, WHY_SPLIT } from "@/lib/data";

export const metadata: Metadata = { title: "Architecture" };

export default function ArchitecturePage() {
  return (
    <section aria-label="Architecture">
      <h2>Workday data stays in the tenant; only a minimal packet leaves it</h2>
      <p className="lede">
        Design Approved review looks at the use case, the reference architecture and the data mapping. So the first decision is the split: what runs in Extend, what runs in PeopleJoy&apos;s service, and exactly which fields cross between them.
      </p>
      <div className="card" data-tour="architecture-diagram"><ArchitectureDiagram /></div>
      <div className="grid2 mt">
        <div className="card" data-tour="extend-components">
          <h3>Extend components</h3>
          <div className="scroll">
            <table className="stack">
              <thead><tr><th>Component</th><th>Type</th><th>Purpose</th></tr></thead>
              <tbody>
                {COMPONENTS.map(([name, type, purpose]) => (
                  <tr key={name}>
                    <td data-l="Component">{name}</td>
                    <td data-l="Type">{type}</td>
                    <td data-l="Purpose">{purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="card" data-tour="why-split">
          <h3>Why this split</h3>
          <ul className="plain">
            {WHY_SPLIT.map(([lead, rest]) => <li key={lead}><b>{lead}</b> {rest}</li>)}
          </ul>
        </div>
      </div>
    </section>
  );
}
