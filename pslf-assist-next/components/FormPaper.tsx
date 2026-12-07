import type { ReactNode } from "react";
import { EMPLOYER, OFFICIAL, TEMPLATE_VERSION, WORKER, type Period } from "@/lib/data";
import { fmtDate } from "@/lib/flow";

type Props = {
  period: Period;
  range: { s: string; e: string | null };
  signature: ReactNode;
  signedOn?: string;
};

/** Simplified illustration of the employer section of the PSLF form. */
export default function FormPaper({ period, range, signature, signedOn }: Props) {
  return (
    <div className="paper">
      <h4>PSLF form · employer certification</h4>
      <div className="sub">Simplified illustration of the employer section · template {TEMPLATE_VERSION}</div>
      <div className="pf">
        <div className="w"><small>Employer name</small>{period.org}</div>
        <div><small>Federal EIN</small>{period.ein}</div>
        <div><small>Employment status</small>{period.status}</div>
        <div className="w"><small>Employer address</small>{EMPLOYER.addr}</div>
        <div><small>Employment begin date</small>{fmtDate(range.s)}</div>
        <div><small>Employment end date</small>{range.e ? fmtDate(range.e) : "Still employed"}</div>
        <div><small>Hours per week</small>{period.hrs}</div>
        <div><small>Employee</small>{WORKER.name}</div>
        <div><small>Authorized official</small>{OFFICIAL.name}</div>
        <div><small>Title</small>{OFFICIAL.title}</div>
        <div className="sigbox">
          <div><small>Signature</small>{signature}</div>
          <div><small>Date</small>{signedOn ?? "Set at signing"}</div>
        </div>
      </div>
    </div>
  );
}
