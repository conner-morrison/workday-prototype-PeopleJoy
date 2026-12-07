// What the Tavus agent can show on the page. These names must match the
// enums in the PAL tool definitions (see meeting-prep/03-tavus-pal-prompt.md).

export const PAGES: Record<string, string> = {
  "/": "Live flow",
  "/architecture": "Architecture",
  "/security": "Security domains",
  "/responsible-ai": "Responsible AI",
  "/challenges": "Challenges",
  "/readiness": "Submission checklist",
  "/plan": "Working together",
};

/** Highlight targets: the page each lives on, and the stage it needs when it is part of the live flow. */
export const TARGETS: Record<string, { page: string; label: string; stage?: number }> = {
  "flow-stages": { page: "/", label: "the four-stage progress rail" },
  "flow-step": { page: "/", label: "the current step of the flow" },
  "security-panel": { page: "/", label: "the 'Who can see this step' panel" },
  "audit-trail": { page: "/", label: "the audit trail" },
  "period-list": { page: "/", label: "Maya's employment periods", stage: 1 },
  "checks": { page: "/", label: "the review checks", stage: 2 },
  "approve-button": { page: "/", label: "the Approve for certification button", stage: 2 },
  "sign-routes": { page: "/", label: "the two signing routes", stage: 3 },
  "attestation": { page: "/", label: "the authority statement", stage: 3 },
  "outcome-tiles": { page: "/", label: "the outcome tiles", stage: 4 },
  "architecture-diagram": { page: "/architecture", label: "the architecture diagram" },
  "extend-components": { page: "/architecture", label: "the Extend components table" },
  "why-split": { page: "/architecture", label: "the reasons for the split" },
  "domain-matrix": { page: "/security", label: "the security domain matrix" },
  "fields-read": { page: "/security", label: "the worker fields the app reads" },
  "fields-never": { page: "/security", label: "the worker fields it never touches" },
  "platform-security": { page: "/security", label: "the platform security practices" },
  "rai-attestation": { page: "/responsible-ai", label: "the draft attestation" },
  "ai-never": { page: "/responsible-ai", label: "what the AI never does" },
  "risks": { page: "/challenges", label: "the ten risks and design answers" },
  "checklist-progress": { page: "/readiness", label: "the checklist progress bar" },
  "checklist": { page: "/readiness", label: "the submission checklist" },
  "phases": { page: "/plan", label: "the eight-week plan" },
  "weekly-routine": { page: "/plan", label: "the weekly routine" },
  "questions": { page: "/plan", label: "the questions for PeopleJoy" },
};

export const DEMO_ACTIONS = ["choose_period", "submit", "resolve_flags", "approve", "return", "sign", "reset"] as const;
export type DemoAction = (typeof DEMO_ACTIONS)[number];
export type DemoResult = { ok: boolean; message: string };

type Controller = (action: DemoAction, period?: string) => DemoResult;

let controller: Controller | null = null;
const waiters: Array<(c: Controller) => void> = [];

/** Called by FlowDemo while it is mounted. */
export function registerDemo(c: Controller | null) {
  controller = c;
  if (c) waiters.splice(0).forEach((w) => w(c));
}

/** Resolves with the flow controller once FlowDemo is mounted, or null after the timeout. */
export function demoController(timeoutMs = 4000): Promise<Controller | null> {
  if (controller) return Promise.resolve(controller);
  return new Promise((resolve) => {
    const t = setTimeout(() => {
      const i = waiters.indexOf(done);
      if (i >= 0) waiters.splice(i, 1);
      resolve(null);
    }, timeoutMs);
    function done(c: Controller) {
      clearTimeout(t);
      resolve(c);
    }
    waiters.push(done);
  });
}
