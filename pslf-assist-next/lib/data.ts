// All people, employers and records here are fictional sample data.

export type Period = {
  id: string;
  org: string;
  ein: string;
  role: string;
  start: string;
  end: string | null;
  hrs: number;
  status: "Full-time" | "Part-time";
  leave?: string;
};

export const WORKER = { name: "Maya Okafor", id: "W-204118", title: "Registered Nurse II", initials: "MO" };

export const EMPLOYER = {
  name: "Riverbend Health System",
  ein: "41-7720195",
  addr: "1200 Harbor Ave, Duluth, MN 55802",
};

export const REVIEWER = { name: "Jordan Reyes", initials: "JR", role: "HR Operations · PSLF Reviewer group" };
export const OFFICIAL = { name: "Dana Whitfield", initials: "DW", title: "Director, HR Operations", role: "Director, HR Operations · Signature authority" };

export const PERIODS: Period[] = [
  { id: "p1", org: "Riverbend Health System", ein: "41-7720195", role: "Registered Nurse II", start: "2021-08-16", end: null, hrs: 36, status: "Full-time", leave: "Unpaid leave Mar 1 – May 30, 2022" },
  { id: "p2", org: "Riverbend Health System", ein: "41-7720195", role: "Patient Care Technician", start: "2018-05-07", end: "2021-08-13", hrs: 24, status: "Part-time" },
  { id: "p3", org: "Lakeside Clinic (acquired 2018)", ein: "41-6631042", role: "Patient Care Technician", start: "2016-02-01", end: "2018-05-04", hrs: 40, status: "Full-time" },
];

export const TEMPLATE_VERSION = "v2026-07";

export const STAGES = [
  { n: 1, title: "Form requested", who: "Employee" },
  { n: 2, title: "HR review", who: "PSLF reviewer" },
  { n: 3, title: "Certify and sign", who: "Authorized official" },
  { n: 4, title: "Form returned", who: "Employee" },
] as const;

export const SECURITY_CONTEXT: Record<number, [string, string][]> = {
  1: [["Domain", "PSLF Self-Service"], ["Access", "Own records only"], ["Reads", "Job history, hours, EIN"], ["Writes", "PSLF Request"]],
  2: [["Domain", "PSLF Request Review"], ["Access", "Requests in reviewer's org"], ["Reads", "Check Results, leave dates"], ["Cannot", "Sign or certify"]],
  3: [["Domain", "PSLF Signature Authority"], ["Access", "Named officials only"], ["Requires", "Step-up sign-in"], ["Separate from", "Review domain"]],
  4: [["Domain", "PSLF Self-Service"], ["Access", "Own signed form"], ["Stored", "Attachment on Request"], ["Retention", "Customer policy"]],
};

export const COMPONENTS: [string, string, string][] = [
  ["Request PSLF Certification", "PMD page", "Employee picks a period or custom dates"],
  ["PSLF Reviewer Workbench", "PMD page", "Flags, explanations, resolve with note"],
  ["Certify Employment", "PMD page", "Signer view, authority statement"],
  ["PSLF Request", "Business object", "Period, status, attachment, audit link"],
  ["Check Result", "Business object", "Rule, outcome, explanation, resolver"],
  ["EIN Map, Signer Authority", "Business objects", "Customer setup without professional services"],
  ["Validate Request", "Orchestration", "Builds packet, calls service, stores results"],
  ["Render and Deliver", "Orchestration", "Template merge, attachment, notification"],
  ["PSLF Certification", "Business process", "Review, approve, certify, with delegation"],
];

export const WHY_SPLIT: [string, string][] = [
  ["Approval and signing stay in Workday's business process,", "so delegation, reassignment and the audit trail come from the platform. No custom workflow engine to review."],
  ["Rules decide, AI explains.", "Pass or flag is deterministic and testable. The model only writes the reviewer-facing sentence, which keeps the AI risk surface small."],
  ["The service keeps no state.", "It holds nothing after responding beyond operational logs without PII, so there's less to answer in security questionnaires."],
  ["Templates are versioned by effective date.", "When FSA revises the form, the new version ships without touching the Extend app."],
  ["Hard calls are idempotent,", "keyed on Request ID, so a retried orchestration never creates a second form."],
];

export const GROUPS = ["Employee", "PSLF reviewer", "Authorized official", "App admin", "Integration user"];

export const MATRIX: [string, ...string[]][] = [
  ["PSLF Self-Service", "own V/M", "—", "—", "—", "—"],
  ["PSLF Request Review", "—", "V/M", "V", "—", "—"],
  ["PSLF Signature Authority", "—", "—", "V/M", "—", "—"],
  ["PSLF Check Results", "—", "V", "V", "—", "M"],
  ["PSLF Audit Log", "—", "V", "V", "V", "M"],
  ["PSLF Configuration", "—", "—", "—", "V/M", "V"],
  ["PSLF Worker Employment (read)", "—", "—", "—", "—", "V"],
];

export const FIELDS_IN = [
  "Legal name and worker ID",
  "Hire, rehire and termination dates",
  "Job history: position, company",
  "Scheduled weekly hours, full or part-time",
  "Leave of absence start and end dates only",
  "Company EIN and address (from the EIN map)",
];

export const FIELDS_OUT = [
  "SSN or any national ID",
  "Date of birth, home address",
  "Compensation and pay history",
  "Leave reasons and medical information",
  "Performance, disciplinary or other HR records",
];

export const PLATFORM_SECURITY: [string, string][] = [
  ["Credentials", "OAuth client credentials mapped to a dedicated integration user with only the domains above. Rotation and revocation runbook in the admin guide: if compromise is suspected, disable the API client first."],
  ["Service calls", "TLS 1.2+, short-lived tokens, request signing, per-tenant keys, payload schema validation on both ends, no PII in URLs or logs."],
  ["Sandbox refresh", "Sandbox refreshes reset credentials. The configuration guide includes a post-refresh checklist, so customer testing isn't blocked for days."],
];

export const RAI: [string, string][] = [
  ["Purpose", "Help HR reviewers spot data problems on a PSLF employment certification before it reaches the loan servicer."],
  ["Data used", "Only the request packet: dates, hours, status, EIN and leave dates. No SSN, pay or health data. Nothing is retained or used for training."],
  ["How it works", "Deterministic rules decide pass or flag. A language model rewrites each flag as one plain sentence with its source. If the model is down, reviewers see the rule text."],
  ["Human oversight", "Every flag needs a named reviewer to confirm or adjust it, with a note. A separate authorized official signs each form. Nothing is auto-approved or auto-signed."],
  ["Override and dismiss", "Reviewers can override any flag. Every override and dismissal is recorded with who, when and why, and shows in the audit log and in reporting."],
  ["Limits and monitoring", "It can't see records outside Workday, such as payroll corrections not yet posted. Override rates are tracked per rule, so a noisy rule gets fixed, not ignored."],
];

export const AI_NEVER = [
  "Approves, rejects or signs a form.",
  "Decides whether someone is PSLF-eligible. HR certifies employment; eligibility is FSA's call.",
  "Trains on customer data or keeps prompts after the response.",
];

export const RISKS: [string, string][] = [
  ["Auto-signing may not hold up", "Hand-drawn or e-sign through FSA. Stamped or typed signatures are a known rejection reason. The official makes one deliberate click per form, which keeps most of the time saving."],
  ["New employer certification since the 2025 rule", "The rule took effect July 1, 2026 and is being challenged in court. The official confirms it at signing; the form template is versioned so wording can change without a redeploy."],
  ["Hospital mergers mean multiple EINs", "An EIN map per company and acquisition date. Periods that cross an EIN boundary get split into separate forms automatically."],
  ["Part-time to full-time changes inside a period", "Status changes are detected, and the request is split or flagged so each form states one status correctly."],
  ["Leaves of absence and hours", "Leave dates (not reasons) are flagged for the reviewer, who decides what hours to certify."],
  ["Stale signatures", "Old forms get returned. The app dates forms at signing and warns the employee before a signed form ages out."],
  ["First review finds a domain too broad", "The domains are split from day one, signature authority is separate, and an access-scope table is part of the submission docs."],
  ["Pages that drift from Workday patterns", "Standard Canvas components only, plus an internal design review against Workday's guidelines before submission."],
  ["Sandbox refresh and credential rotation", "A post-refresh runbook, a scoped integration user, and a documented response for a compromised API client."],
  ["Annual recertification spikes", "Orchestrations are idempotent and run in batches, so hundreds of requests in one week don't duplicate forms or hit limits."],
];

export const CHECKLIST: [string, string[]][] = [
  ["Architecture and data", ["Use case statement agreed", "Reference architecture diagram", "Data mapping: every field, source, destination", "Data retention and deletion statement"]],
  ["Security", ["Domain list with policies", "Access-scope table per security group", "Integration user and OAuth client setup", "Credential rotation and revocation runbook"]],
  ["Configuration", ["Install guide, no professional services needed", "EIN map and signer authority setup", "Business process configuration steps", "Post-sandbox-refresh checklist"]],
  ["Responsible AI", ["Purpose, data and model description", "Human review points and override logging", "Limits, monitoring and incident contact", "Attestation reviewed by PeopleJoy legal"]],
  ["Design review", ["Canvas components only, no custom styling", "Error, empty and loading states on every page", "Accessibility pass: keyboard, contrast, labels", "Performance check with a realistic data volume"]],
  ["Listing", ["Listing copy matches the real workflow", "Screenshots from the sandbox tenant", "Support contacts and SLAs", "Release notes and version plan"]],
];

export const PHASES: [string, string, string, string][] = [
  ["Week 1", "Discovery", "Walk through the app, confirm the Extend and service split, data mapping draft, partner-tier and tenant check.", "Gate: architecture sign-off"],
  ["Weeks 2–3", "Foundation", "Business objects, security domains, EIN map and signer setup, employee request page.", "Gate: security review with Femi"],
  ["Weeks 4–5", "Review flow", "Validation orchestration, service contract, reviewer workbench, business process.", "Gate: end-to-end in sandbox"],
  ["Week 6", "Certify and deliver", "Signing routes, template rendering, attachments, notifications, audit.", "Gate: pilot-ready build"],
  ["Week 7", "Pre-review", "Internal design review, docs, Responsible AI attestation, listing assets.", "Gate: checklist at 100%"],
  ["Week 8+", "Submission", "Submit, answer reviewer findings fast, Marketplace listing.", "Gate: Design Approved"],
];

export const QUESTIONS = [
  "Is PeopleJoy already a Workday partner, and at which tier?",
  "Do you have an Extend development tenant?",
  "Target date for submission?",
  "Whose AI model, and where is it hosted?",
  "Who legally signs today at your pilot hospitals?",
];
