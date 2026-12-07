type Box = { x: number; y: number; w: number; h: number; title: string; lines: string[]; strong?: boolean };

const TENANT: Box[] = [
  { x: 34, y: 88, w: 240, h: 76, title: "PMD pages", lines: ["Request · Reviewer workbench", "Signer · Admin setup"] },
  { x: 306, y: 88, w: 240, h: 76, title: "Business process", lines: ["Review → approve → certify", "Delegations, reassign, audit"] },
  { x: 34, y: 196, w: 240, h: 96, title: "Business objects", lines: ["PSLF Request · Check Result", "Signer Authority · EIN Map", "Audit Event"] },
  { x: 306, y: 196, w: 240, h: 96, title: "Orchestrations", lines: ["Build data packet", "Call service · retry, idempotent", "Store PDF · notify"], strong: true },
  { x: 34, y: 324, w: 240, h: 76, title: "Workday HCM data", lines: ["Hire/end dates, scheduled hours", "Leaves, company and EIN"] },
  { x: 306, y: 324, w: 240, h: 76, title: "Security domains", lines: ["7 app domains, least privilege", "Mapped to customer groups"] },
];

const SERVICE: Box[] = [
  { x: 712, y: 86, w: 256, h: 62, title: "Validation rules", lines: ["Deterministic checks decide"] },
  { x: 712, y: 160, w: 256, h: 62, title: "AI explanation", lines: ["Plain-language reasons only"] },
  { x: 712, y: 234, w: 256, h: 62, title: "PDF renderer", lines: ["Versioned form templates"] },
];

const NEVER = ["SSN", "Date of birth", "Pay and comp", "Home address", "Leave reasons"];

function Node({ b, fill }: { b: Box; fill: string }) {
  return (
    <g>
      <rect x={b.x} y={b.y} width={b.w} height={b.h} rx="10" fill={fill} stroke={b.strong ? "var(--blue)" : "var(--line)"} strokeWidth={b.strong ? 2 : 1} />
      <text x={b.x + 16} y={b.y + 28} fontWeight="700">{b.title}</text>
      {b.lines.map((l, i) => (
        <text key={l} x={b.x + 16} y={b.y + 48 + i * 17} fontSize="13" opacity=".75">{l}</text>
      ))}
    </g>
  );
}

export default function ArchitectureDiagram() {
  const thin = { stroke: "currentColor", strokeWidth: 1.5, markerEnd: "url(#ar)", opacity: 0.6 };
  return (
    <figure className="diagram">
      <svg viewBox="0 0 1180 500" role="img" aria-label="PSLF Assist architecture: Extend app inside the customer's Workday tenant calls the PeopleJoy service with a minimized data packet; signing goes through the authorized official, and the signed form returns to the employee inside Workday.">
        <defs>
          <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="currentColor" />
          </marker>
        </defs>

        <rect x="10" y="10" width="560" height="480" rx="18" fill="var(--bsoft)" stroke="var(--blue)" strokeWidth="1.5" />
        <text x="34" y="44" fontSize="17" fontWeight="700" fill="var(--blue2)">Customer&apos;s Workday tenant</text>
        <text x="34" y="66" fontSize="13" fill="currentColor" opacity=".7">Extend app · governed by tenant security</text>
        <g fontSize="14" fill="currentColor">
          {TENANT.map((b) => <Node key={b.title} b={b} fill="var(--card)" />)}
          <rect x="34" y="424" width="512" height="48" rx="10" fill="var(--card)" stroke="var(--line)" />
          <text x="50" y="454" fontWeight="700">Credentials</text>
          <text x="146" y="454" fontSize="13" opacity=".75">OAuth client + scoped integration user, held in the tenant</text>
        </g>
        <line x1="154" y1="164" x2="154" y2="194" {...thin} />
        <line x1="154" y1="322" x2="154" y2="294" {...thin} />
        <line x1="276" y1="244" x2="304" y2="244" {...thin} />
        <line x1="426" y1="166" x2="426" y2="194" {...thin} />

        <rect x="690" y="10" width="300" height="300" rx="18" fill="var(--card)" stroke="var(--line)" strokeWidth="1.5" />
        <text x="712" y="44" fontSize="17" fontWeight="700" fill="currentColor">PeopleJoy service</text>
        <text x="712" y="66" fontSize="13" fill="currentColor" opacity=".7">Stateless per request, US-hosted</text>
        <g fontSize="14" fill="currentColor">
          {SERVICE.map((b) => <Node key={b.title} b={b} fill="var(--bg)" />)}
        </g>

        <rect x="690" y="350" width="300" height="140" rx="18" fill="var(--asoft)" stroke="var(--amber)" strokeWidth="1.5" />
        <text x="712" y="384" fontSize="17" fontWeight="700" fill="var(--amber)">Federal Student Aid</text>
        <g fontSize="14" fill="currentColor">
          <text x="712" y="408">PSLF Help Tool e-sign request</text>
          <text x="712" y="428">or the signed PDF, submitted</text>
          <text x="712" y="448">by the employee</text>
        </g>

        <line x1="548" y1="226" x2="686" y2="226" stroke="var(--blue)" strokeWidth="2.5" markerEnd="url(#ar)" />
        <text x="582" y="196" fontSize="13" fill="var(--blue2)" fontWeight="700">minimal packet</text>
        <text x="582" y="214" fontSize="13" fill="currentColor" opacity=".8">dates, hours, EIN</text>
        <line x1="688" y1="264" x2="550" y2="264" stroke="currentColor" strokeWidth="2" markerEnd="url(#ar)" opacity=".7" />
        <text x="582" y="286" fontSize="13" fill="currentColor" opacity=".8">findings + PDF</text>
        <line x1="572" y1="452" x2="686" y2="452" stroke="var(--amber)" strokeWidth="2.5" strokeDasharray="6 5" markerEnd="url(#ar)" />
        <text x="590" y="424" fontSize="13" fill="var(--amber)" fontWeight="700">signed by</text>
        <text x="590" y="441" fontSize="13" fill="var(--amber)" fontWeight="700">a person</text>

        <rect x="1030" y="120" width="140" height="150" rx="14" fill="var(--card)" stroke="var(--line)" />
        <text x="1046" y="150" fontSize="14" fontWeight="700" fill="currentColor">Never sent</text>
        <g fontSize="13" fill="currentColor" opacity=".8">
          {NEVER.map((n, i) => <text key={n} x="1046" y={174 + i * 20}>{n}</text>)}
        </g>
      </svg>
      <figcaption>
        The orchestration builds the packet from the Request object and sends only what the form needs. The service returns findings and the rendered PDF, which is stored back in Workday as an attachment. Signing is always a named person&apos;s act.
      </figcaption>
    </figure>
  );
}
