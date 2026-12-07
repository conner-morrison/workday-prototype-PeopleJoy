"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [
  { href: "/", label: "Live flow" },
  { href: "/architecture", label: "Architecture" },
  { href: "/security", label: "Security domains" },
  { href: "/responsible-ai", label: "Responsible AI" },
  { href: "/challenges", label: "Challenges" },
  { href: "/readiness", label: "Submission checklist" },
  { href: "/plan", label: "Working together" },
];

export default function Tabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Sections">
      {TABS.map((t) => (
        <Link key={t.href} href={t.href} aria-current={path === t.href ? "page" : undefined}>
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
