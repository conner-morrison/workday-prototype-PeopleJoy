import { EMPLOYER, PERIODS, type Period } from "./data";

export type Stage = 1 | 2 | 3 | 4;
export type Route = "help" | "pdf";
export type LogEntry = { t: string; m: string; who: string };

export type FlowState = {
  stage: Stage;
  sel: string;
  custom: boolean;
  cs: string;
  ce: string;
  res: Record<string, string>;
  route: Route;
  attest: boolean;
  sig: string | null;
  log: LogEntry[];
};

export type CheckKind = "ok" | "warn" | "info";
export type Check = { id: string; kind: CheckKind; title: string; text: string; src: string };

export const SEED_LOG: LogEntry[] = [
  { t: "Dec 1, 9:02 AM", m: "App configured: EIN map, signer authority, form template v2026-07", who: "App admin" },
];

export const initialFlow = (log: LogEntry[] = SEED_LOG): FlowState => ({
  stage: 1,
  sel: "p1",
  custom: false,
  cs: "2021-08-16",
  ce: "2026-11-30",
  res: {},
  route: "help",
  attest: false,
  sig: null,
  log,
});

/** Formats a yyyy-mm-dd string in local time (date-only strings would otherwise parse as UTC). */
export function fmtDate(d: string | null): string {
  if (!d) return "Present";
  const [y, m, dd] = d.split("-").map(Number);
  return new Date(y, m - 1, dd).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export const stamp = () =>
  new Date().toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

export const periodOf = (s: FlowState): Period => PERIODS.find((p) => p.id === s.sel) ?? PERIODS[0];

export function rangeOf(s: FlowState): { s: string; e: string | null } {
  const p = periodOf(s);
  return s.custom ? { s: s.cs, e: s.ce } : { s: p.start, e: p.end };
}

/** Rules decide pass or flag; the "AI explanation" source marks text a model would phrase. */
export function runChecks(s: FlowState): Check[] {
  const p = periodOf(s);
  const r = rangeOf(s);
  const out: Check[] = [];

  const outside = s.custom && (r.s < p.start || (p.end !== null && r.e !== null && r.e > p.end));
  out.push(
    outside
      ? { id: "dates", kind: "warn", title: "Dates differ from Workday record", text: `Requested ${fmtDate(r.s)} – ${fmtDate(r.e)}; Workday shows ${fmtDate(p.start)} – ${fmtDate(p.end)}. The form must reflect the record or a documented correction.`, src: "Rule · Workday job history" }
      : { id: "dates", kind: "ok", title: "Dates match Workday record", text: `${fmtDate(r.s)} – ${fmtDate(r.e)} matches the job history for ${p.role}.`, src: "Rule · Workday job history" },
  );

  out.push(
    p.ein !== EMPLOYER.ein
      ? { id: "ein", kind: "warn", title: "Different employer EIN", text: `This period was with ${p.org}, EIN ${p.ein}. One form covers one employer. Confirm whether the acquired entity's EIN applies and whether a separate form is needed.`, src: "Rule · EIN map" }
      : { id: "ein", kind: "ok", title: "EIN matches the certifying employer", text: `EIN ${EMPLOYER.ein}, ${EMPLOYER.name}. The organization is listed as a 501(c)(3) in the app's EIN map.`, src: "Rule · EIN map" },
  );

  out.push(
    p.hrs >= 30
      ? { id: "hrs", kind: "ok", title: `${p.status}, ${p.hrs} scheduled hours a week`, text: "Scheduled hours are consistent across the period. HR certifies hours; eligibility is decided by FSA.", src: "Rule · scheduled hours" }
      : { id: "hrs", kind: "info", title: `${p.status}, ${p.hrs} scheduled hours a week`, text: "Below 30 hours a week. Certify actual average hours; the employee may combine employers. The app does not judge eligibility.", src: "AI explanation · reviewed rule" },
  );

  if (p.leave) {
    out.push({ id: "leave", kind: "warn", title: "Leave of absence inside the period", text: `${p.leave}. Decide whether the hours to certify reflect this leave before signing.`, src: "Rule · absence records" });
  }

  out.push({ id: "dup", kind: "ok", title: "No overlapping certification", text: "No signed form in the last 12 months covers these dates.", src: "Rule · PSLF Request history" });
  return out;
}

export const openFlags = (s: FlowState) => runChecks(s).filter((c) => c.kind === "warn" && !s.res[c.id]);

export type Action =
  | { type: "select"; id: string }
  | { type: "custom"; on: boolean }
  | { type: "dates"; cs?: string; ce?: string }
  | { type: "submit" }
  | { type: "resolve"; id: string; note: string }
  | { type: "approve" }
  | { type: "return" }
  | { type: "route"; route: Route }
  | { type: "attest"; on: boolean }
  | { type: "signature"; dataUrl: string | null }
  | { type: "sign" }
  | { type: "reset" };

const log = (s: FlowState, m: string, who: string): LogEntry[] => [{ t: stamp(), m, who }, ...s.log];

export function reducer(s: FlowState, a: Action): FlowState {
  switch (a.type) {
    case "select":
      return { ...s, sel: a.id };
    case "custom":
      return { ...s, custom: a.on };
    case "dates":
      return { ...s, cs: a.cs ?? s.cs, ce: a.ce ?? s.ce };
    case "submit": {
      const next = { ...s, stage: 2 as Stage, res: {} };
      const r = rangeOf(s);
      const flagged = runChecks(next).filter((c) => c.kind === "warn").length;
      let l = log(s, `Request submitted: ${periodOf(s).role}, ${fmtDate(r.s)} – ${fmtDate(r.e)}`, "Maya Okafor");
      l = [{ t: stamp(), m: `Checks run: ${flagged} flagged for review`, who: "Orchestration" }, ...l];
      return { ...next, log: l };
    }
    case "resolve":
      return { ...s, res: { ...s.res, [a.id]: a.note }, log: log(s, `Flag resolved (${a.id}): ${a.note}`, "Jordan Reyes") };
    case "approve":
      if (openFlags(s).length) return s;
      return { ...s, stage: 3, log: log(s, "Approved for certification", "Jordan Reyes") };
    case "return":
      return { ...s, stage: 1, log: log(s, "Returned to employee with note", "Jordan Reyes") };
    case "route":
      return { ...s, route: a.route, sig: null };
    case "attest":
      return { ...s, attest: a.on };
    case "signature":
      return { ...s, sig: a.dataUrl };
    case "sign": {
      if (!s.attest) return { ...s, log: log(s, "Signing blocked: authority statement not confirmed", "System") };
      if (s.route === "pdf" && !s.sig) return { ...s, log: log(s, "Signing blocked: no signature drawn", "System") };
      let l = log(s, s.route === "help" ? "Certified via PSLF Help Tool e-sign; status synced" : "Signed and certified in app (drawn signature)", "Dana Whitfield");
      l = [{ t: stamp(), m: "Form returned to employee inbox", who: "Orchestration" }, ...l];
      return { ...s, stage: 4, log: l };
    }
    case "reset":
      return initialFlow(s.log);
  }
}
