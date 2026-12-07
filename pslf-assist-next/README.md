# PSLF Assist — working concept (Next.js)

A clickable concept of a Workday Extend app for PSLF employment certification, built for a client discussion. It is a design and planning prototype in Next.js, not code running in a Workday tenant. All people, employers and records are fictional sample data.

## Run

Node.js 20+ is required.

```powershell
npm install
npm run dev        # http://localhost:3000, hot reload
# or
npm run build
npm start          # production build, http://localhost:3000
```

## Routes

| Route | What it shows |
|---|---|
| `/` | Live flow: employee request → HR review (rule checks, AI explanations, human resolution) → certify and sign → form returned, with audit trail and security context |
| `/architecture` | Extend vs. PeopleJoy service split, data crossing the boundary, Extend component list |
| `/security` | Security domain matrix, worker fields read vs. never touched, platform practices |
| `/responsible-ai` | Draft Responsible AI attestation |
| `/challenges` | Risks and the design answer for each |
| `/readiness` | Submission checklist (saved in the browser's localStorage) |
| `/plan` | Eight-week plan, weekly routine, questions for the client |

## Structure

- `lib/data.ts`: all sample data and page content
- `lib/flow.ts`: flow state, reducer and validation rules (rules decide; AI text only explains)
- `components/`: `FlowDemo` (client), `SignaturePad` (client), `Checklist` (client), `FormPaper`, `ArchitectureDiagram`, `Tabs`
- `app/`: one folder per route; `globals.css` holds the Canvas-inspired styles (light and dark)
