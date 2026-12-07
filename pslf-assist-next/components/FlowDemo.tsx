"use client";

import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import FormPaper from "./FormPaper";
import SignaturePad from "./SignaturePad";
import { OFFICIAL, PERIODS, REVIEWER, SECURITY_CONTEXT, STAGES, WORKER } from "@/lib/data";
import { fmtDate, initialFlow, openFlags, periodOf, rangeOf, reducer, runChecks, type Action, type FlowState, type Stage } from "@/lib/flow";
import { registerDemo, type DemoResult } from "@/lib/tour";

function Who({ initials, name, role }: { initials: string; name: string; role: string }) {
  return (
    <div className="who">
      <div className="av">{initials}</div>
      <div><b>{name}</b><small>{role}</small></div>
    </div>
  );
}

function Rail({ stage }: { stage: number }) {
  return (
    <div className="rail" data-tour="flow-stages">
      <div className="fill" style={{ width: `${((stage - 1) / 3) * 75}%` }} />
      <div className="token" aria-hidden="true" style={{ left: `${12.5 + (stage - 1) * 25}%` }}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></svg>
      </div>
      {STAGES.map((st) => {
        const cls = st.n < stage || stage === 4 ? "st done" : st.n === stage ? "st now" : "st";
        return (
          <div key={st.n} className={cls}>
            <div className="dot">{st.n}</div>
            <b>{st.title}</b>
            <span>{st.who}</span>
          </div>
        );
      })}
    </div>
  );
}

type StepProps = { s: FlowState; d: (a: Action) => void };

function RequestStep({ s, d }: StepProps) {
  return (
    <>
      <div className="bar">
        <Who initials={WORKER.initials} name={WORKER.name} role={`${WORKER.title} · ${WORKER.id}`} />
        <span className="chip info">Employee self-service</span>
      </div>
      <h2>Request PSLF employment certification</h2>
      <p className="note" style={{ margin: "8px 0 16px" }}>These are your employment periods as Workday records them. Pick one, or request different dates.</p>
      <div className="opts" data-tour="period-list">
        {PERIODS.map((p) => (
          <label key={p.id} className="opt">
            <input type="radio" name="period" value={p.id} checked={s.sel === p.id} onChange={() => d({ type: "select", id: p.id })} />
            <span><b>{p.role}</b><span className="m">{p.org} · EIN {p.ein}</span></span>
            <span className="r">{fmtDate(p.start)} – {fmtDate(p.end)}<span className="m">{p.status}, {p.hrs} h/wk</span></span>
          </label>
        ))}
        <label className="opt">
          <input type="checkbox" id="custom-dates" checked={s.custom} onChange={(e) => d({ type: "custom", on: e.target.checked })} />
          <span><b>Use different dates</b><span className="m">Goes to HR with your reason; dates outside the record are flagged</span></span>
          <span />
        </label>
      </div>
      {s.custom && (
        <div className="dates">
          <label htmlFor="cs">Start<input type="date" id="cs" value={s.cs} onChange={(e) => d({ type: "dates", cs: e.target.value })} /></label>
          <label htmlFor="ce">End<input type="date" id="ce" value={s.ce} onChange={(e) => d({ type: "dates", ce: e.target.value })} /></label>
        </div>
      )}
      <div className="ai">
        <span className="chip info">Privacy</span>
        <span>Your SSN is never entered here. You complete your own section in the PSLF Help Tool; this request only covers what HR certifies.</span>
      </div>
      <button className="btn pri" type="button" onClick={() => d({ type: "submit" })}>Submit request</button>
    </>
  );
}

function ReviewStep({ s, d }: StepProps) {
  const checks = runChecks(s);
  const open = openFlags(s).length;
  return (
    <>
      <div className="bar">
        <Who initials={REVIEWER.initials} name={REVIEWER.name} role={REVIEWER.role} />
        <span className={`chip ${open ? "warn" : "ok"}`}>{open ? `${open} to resolve` : "Ready to approve"}</span>
      </div>
      <h2>Review: {WORKER.name}, {periodOf(s).role}</h2>
      <div className="ai">
        <span className="chip info">AI</span>
        <span><b>Suggestions, not decisions.</b> Checks run on Workday records. The AI writes the explanation. You resolve each flag, and your note goes in the audit trail.</span>
      </div>
      <div className="checks" data-tour="checks">
        {checks.map((c) => {
          const note = s.res[c.id];
          const label = c.kind === "ok" ? "Pass" : c.kind === "warn" ? (note ? "Resolved" : "Needs review") : "Note";
          const kind = c.kind === "warn" && note ? "ok" : c.kind;
          return (
            <div key={c.id} className="ck">
              <div className="h"><b>{c.title}</b><span className={`chip ${kind}`}>{label}</span></div>
              <p>{c.text}</p>
              <div className="src">{c.src}</div>
              {c.kind === "warn" && (note ? (
                <p className="note">Reviewer: {note}</p>
              ) : (
                <div className="act">
                  <button className="btn" type="button" onClick={() => d({ type: "resolve", id: c.id, note: "Confirmed against records" })}>Confirm as recorded</button>
                  <button className="btn" type="button" onClick={() => d({ type: "resolve", id: c.id, note: "Adjusted and noted; employee notified" })}>Adjust and note</button>
                </div>
              ))}
            </div>
          );
        })}
      </div>
      <div className="act lg">
        <button className="btn pri" type="button" data-tour="approve-button" disabled={open > 0} onClick={() => d({ type: "approve" })}>Approve for certification</button>
        <button className="btn" type="button" onClick={() => d({ type: "return" })}>Return to employee</button>
      </div>
    </>
  );
}

function SignStep({ s, d }: StepProps) {
  const [clearKey, setClearKey] = useState(0);
  const attestRef = useRef<HTMLInputElement>(null);
  const onSig = useCallback((url: string | null) => d({ type: "signature", dataUrl: url }), [d]);
  const signature = s.route === "help"
    ? <div className="stamp">Signature collected by FSA e-sign request to the authorized official</div>
    : <SignaturePad onChange={onSig} clearKey={clearKey} />;
  const sign = () => {
    if (!s.attest) attestRef.current?.focus();
    d({ type: "sign" });
  };
  return (
    <>
      <div className="bar">
        <Who initials={OFFICIAL.initials} name={OFFICIAL.name} role={OFFICIAL.role} />
        <span className="chip info">Step-up sign-in verified</span>
      </div>
      <h2>Certify and sign</h2>
      <div className="opts spaced" data-tour="sign-routes">
        <label className="opt">
          <input type="radio" name="route" checked={s.route === "help"} onChange={() => d({ type: "route", route: "help" })} />
          <span><b>PSLF Help Tool e-sign</b><span className="m">FSA emails the official an e-sign request. The app shows the verified data beside it.</span></span>
          <span className="chip ok">Recommended</span>
        </label>
        <label className="opt">
          <input type="radio" name="route" checked={s.route === "pdf"} onChange={() => d({ type: "route", route: "pdf" })} />
          <span><b>Sign the PDF here</b><span className="m">Hand-drawn signature, one form at a time</span></span>
          <span />
        </label>
      </div>
      <FormPaper period={periodOf(s)} range={rangeOf(s)} signature={signature} />
      <label className="attest" htmlFor="attest" data-tour="attestation">
        <input ref={attestRef} type="checkbox" id="attest" checked={s.attest} onChange={(e) => d({ type: "attest", on: e.target.checked })} />
        <span>I am authorized to certify employment for this employer, and I have reviewed the dates, hours and employer certifications on this form.</span>
      </label>
      <div className="act lg">
        <button className="btn pri" type="button" onClick={sign}>Sign and certify</button>
        {s.route === "pdf" && (
          <button className="btn" type="button" onClick={() => { setClearKey((k) => k + 1); d({ type: "signature", dataUrl: null }); }}>Clear signature</button>
        )}
      </div>
      <p className="note" style={{ marginTop: 12 }}>
        Why not auto-sign with a stored signature: typed or stamped signatures are a known rejection reason, and the employer&apos;s certifications under the 2025 rule are the official&apos;s own statement. One deliberate click per form keeps the time savings and removes the risk.
      </p>
    </>
  );
}

function DoneStep({ s, d }: StepProps) {
  const signature = s.route === "help" || !s.sig
    ? <div className="stamp">Signed in PSLF Help Tool e-sign<br />by {OFFICIAL.name}</div>
    // eslint-disable-next-line @next/next/no-img-element
    : <img className="sigimg" alt="Drawn signature" src={s.sig} />;
  return (
    <>
      <div className="done-hero">
        <div className="big"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><path d="M5 12l5 5L20 7" /></svg></div>
        <div>
          <h2>Form returned to {WORKER.name}</h2>
          <p className="note" style={{ margin: "6px 0 0" }}>Delivered to her Workday inbox and stored on the PSLF Request as an attachment.</p>
        </div>
      </div>
      <div className="kpis" data-tour="outcome-tiles">
        <div><b>4 min</b><span>HR hands-on time</span></div>
        <div><b>1</b><span>flag caught before FSA</span></div>
        <div><b>0</b><span>fields retyped</span></div>
      </div>
      <FormPaper period={periodOf(s)} range={rangeOf(s)} signature={signature} signedOn={new Date().toLocaleDateString("en-US")} />
      <div className="act lg"><button className="btn pri" type="button" onClick={() => d({ type: "reset" })}>Start another request</button></div>
      <p className="note" style={{ marginTop: 10 }}>Time figures are illustrative targets for the demo, not measurements.</p>
    </>
  );
}

const STAGE_NAME: Record<Stage, string> = { 1: "Stage 1, Form requested", 2: "Stage 2, HR review", 3: "Stage 3, Certify and sign", 4: "Stage 4, Form returned" };

/** Lets the Tavus agent drive the flow through its demo_step tool. */
function useDemoController(s: FlowState, d: (a: Action) => void) {
  const ref = useRef(s);
  ref.current = s;
  useEffect(() => {
    registerDemo((action, period) => {
      let cur = ref.current;
      const apply = (a: Action) => {
        cur = reducer(cur, a);
        d(a);
      };
      const wrong = (need: Stage): DemoResult => ({ ok: false, message: `The flow is at ${STAGE_NAME[cur.stage]}; this action needs ${STAGE_NAME[need]}.` });
      let result: DemoResult;
      switch (action) {
        case "choose_period": {
          if (cur.stage !== 1) { result = wrong(1); break; }
          const p = PERIODS.find((x) => x.id === period);
          if (!p) { result = { ok: false, message: "Unknown period. Use p1, p2 or p3." }; break; }
          apply({ type: "custom", on: false });
          apply({ type: "select", id: p.id });
          result = { ok: true, message: `Selected ${p.role} at ${p.org}, ${fmtDate(p.start)} to ${fmtDate(p.end)}, ${p.status}, ${p.hrs} hours a week.` };
          break;
        }
        case "submit": {
          if (cur.stage !== 1) { result = wrong(1); break; }
          apply({ type: "submit" });
          const flags = openFlags(cur).map((c) => c.title);
          result = { ok: true, message: `Submitted. Now at ${STAGE_NAME[2]}. ${flags.length ? `Flags needing review: ${flags.join("; ")}.` : "No flags; ready to approve."}` };
          break;
        }
        case "resolve_flags": {
          if (cur.stage !== 2) { result = wrong(2); break; }
          const flags = openFlags(cur);
          flags.forEach((c) => apply({ type: "resolve", id: c.id, note: "Adjusted and noted; employee notified" }));
          result = { ok: true, message: flags.length ? `Resolved ${flags.length} flag(s) with a reviewer note: ${flags.map((c) => c.title).join("; ")}. Approve is now enabled.` : "No open flags to resolve." };
          break;
        }
        case "approve": {
          if (cur.stage !== 2) { result = wrong(2); break; }
          const flags = openFlags(cur);
          if (flags.length) { result = { ok: false, message: `Approve is disabled: ${flags.length} flag(s) still need a reviewer decision (${flags.map((c) => c.title).join("; ")}).` }; break; }
          apply({ type: "approve" });
          result = { ok: true, message: `Approved. Now at ${STAGE_NAME[3]}, with ${OFFICIAL.name}.` };
          break;
        }
        case "return": {
          if (cur.stage !== 2) { result = wrong(2); break; }
          apply({ type: "return" });
          result = { ok: true, message: `Returned to the employee with a note. Back at ${STAGE_NAME[1]}.` };
          break;
        }
        case "sign": {
          if (cur.stage !== 3) { result = wrong(3); break; }
          apply({ type: "route", route: "help" });
          apply({ type: "attest", on: true });
          apply({ type: "sign" });
          result = { ok: true, message: `Authority statement confirmed and signed through the PSLF Help Tool e-sign route. Now at ${STAGE_NAME[4]}: the form is in ${WORKER.name}'s Workday inbox.` };
          break;
        }
        case "reset":
          apply({ type: "reset" });
          result = { ok: true, message: `Flow reset to ${STAGE_NAME[1]}. The audit trail is kept.` };
          break;
      }
      ref.current = cur;
      return result;
    });
    return () => registerDemo(null);
  }, [d]);
}

export default function FlowDemo() {
  const [s, d] = useReducer(reducer, undefined, () => initialFlow());
  useDemoController(s, d);
  const Step = { 1: RequestStep, 2: ReviewStep, 3: SignStep, 4: DoneStep }[s.stage];
  return (
    <>
      <Rail stage={s.stage} />
      <div className="app">
        <div className="card" aria-live="polite" data-tour="flow-step"><Step s={s} d={d} /></div>
        <aside className="side">
          <div className="card" data-tour="security-panel">
            <h3>Who can see this step</h3>
            <div className="sec">
              {SECURITY_CONTEXT[s.stage].map(([k, v]) => <div key={k}><span>{k}</span><span>{v}</span></div>)}
            </div>
          </div>
          <div className="card" data-tour="audit-trail">
            <h3>Audit trail</h3>
            <ol className="log">
              {s.log.map((l, i) => (
                <li key={`${l.t}-${i}`}><time>{l.t}</time><span>{l.m}<br /><span className="note">{l.who}</span></span></li>
              ))}
            </ol>
          </div>
          <p className="note">Sample data. Riverbend Health System and its staff are fictional. This is a Next.js concept, not code running in a Workday tenant.</p>
        </aside>
      </div>
    </>
  );
}
