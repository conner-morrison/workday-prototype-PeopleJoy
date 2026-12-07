import type { Metadata } from "next";
import { FIELDS_IN, FIELDS_OUT, GROUPS, MATRIX, PLATFORM_SECURITY } from "@/lib/data";

export const metadata: Metadata = { title: "Security domains" };

function Cell({ v }: { v: string }) {
  if (v === "—") return <span className="no">—</span>;
  return <span className={v.includes("M") ? "yes" : "ro"}>{v}</span>;
}

export default function SecurityPage() {
  return (
    <section aria-label="Security domains">
      <h2>Seven narrow domains the customer maps to their own groups</h2>
      <p className="lede">
        Least privilege by default. The signature authority domain is kept separate from review, so the person who checks a form is not automatically the person who can certify it. Domain names are proposals; final names follow PeopleJoy&apos;s naming standard.
      </p>
      <div className="card" data-tour="domain-matrix">
        <div className="scroll">
          <table>
            <thead>
              <tr><th>Domain</th>{GROUPS.map((g) => <th key={g} className="c">{g}</th>)}</tr>
            </thead>
            <tbody>
              {MATRIX.map(([domain, ...cells]) => (
                <tr key={domain}>
                  <td><b>{domain}</b></td>
                  {cells.map((v, i) => <td key={GROUPS[i]} className="c"><Cell v={v} /></td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note" style={{ marginTop: 10 }}>V = view, M = modify, own = only the worker&apos;s own records. The integration user has no UI access.</p>
      </div>
      <div className="grid2 mt">
        <div className="card" data-tour="fields-read"><h3>Worker fields the app reads</h3><ul className="plain">{FIELDS_IN.map((f) => <li key={f}>{f}</li>)}</ul></div>
        <div className="card" data-tour="fields-never"><h3>Worker fields it never touches</h3><ul className="plain">{FIELDS_OUT.map((f) => <li key={f}>{f}</li>)}</ul></div>
      </div>
      <div className="card mt" data-tour="platform-security">
        <h3>Platform security practices</h3>
        <div className="grid3" style={{ marginTop: 8 }}>
          {PLATFORM_SECURITY.map(([h, t]) => <div key={h}><b>{h}</b><p className="note">{t}</p></div>)}
        </div>
      </div>
    </section>
  );
}
