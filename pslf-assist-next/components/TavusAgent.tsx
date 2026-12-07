"use client";

import { TavusIntegration, type TavusEventMap } from "@tavus/widget";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { DEMO_ACTIONS, PAGES, TARGETS, demoController, type DemoAction, type DemoResult } from "@/lib/tour";

/** Tavus Widget deployment (not a secret). Leave empty to render nothing. */
const DEPLOYMENT_ID = "76b24a26-7088-4230-aa22-44375abf2371";

/** Page-level overrides merged over the deployment's portal settings. */
const OVERRIDE_CONFIG = JSON.stringify({ customization: { branding: { hide_tavus_badge: true } } });

const pageLabel =(path: string) => PAGES[path] ?? path;

const contextFor = (path: string) =>
  `The visitor is on the PSLF Assist concept website, currently viewing the "${pageLabel(path)}" page (${path}). ` +
  "The site is a Next.js concept with fictional data, not code running in Workday.";

/** Resolves with the first element matching the selector, watching DOM changes until the timeout. */
function waitFor(selector: string, timeoutMs: number): Promise<Element | null> {
  const found = document.querySelector(selector);
  if (found) return Promise.resolve(found);
  return new Promise((resolve) => {
    const obs = new MutationObserver(() => {
      const el = document.querySelector(selector);
      if (el) {
        obs.disconnect();
        clearTimeout(t);
        resolve(el);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
    const t = setTimeout(() => {
      obs.disconnect();
      resolve(null);
    }, timeoutMs);
  });
}

function flash(el: Element) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  el.classList.remove("tour-hl");
  void (el as HTMLElement).offsetWidth; // restart the animation if it is already highlighted
  el.classList.add("tour-hl");
  window.setTimeout(() => el.classList.remove("tour-hl"), 4000);
}

export default function TavusAgent() {
  const router = useRouter();
  const path = usePathname();
  const pathRef = useRef(path);
  const liveRef = useRef(false);
  const integrationRef = useRef<TavusIntegration | null>(null);

  useEffect(() => {
    if (!DEPLOYMENT_ID) return;

    const go = (page: string) => {
      if (pathRef.current !== page) router.push(page);
    };

    const run = async (name: string, args: Record<string, unknown>): Promise<DemoResult> => {
      switch (name) {
        case "show_page": {
          const page = String(args.page ?? "");
          if (!(page in PAGES)) return { ok: false, message: `Unknown page "${page}".` };
          go(page);
          window.scrollTo({ top: 0, behavior: "smooth" });
          return { ok: true, message: `Now showing the ${pageLabel(page)} page.` };
        }
        case "highlight": {
          const id = String(args.target ?? "");
          const target = TARGETS[id];
          if (!target) return { ok: false, message: `Unknown target "${id}".` };
          const samePage = pathRef.current === target.page;
          go(target.page);
          const el = await waitFor(`[data-tour="${id}"]`, samePage ? 400 : 5000);
          if (!el) {
            return {
              ok: false,
              message: target.stage
                ? `${target.label} is only visible at stage ${target.stage} of the live flow. Use demo_step to get there first.`
                : `Could not find ${target.label} on the page.`,
            };
          }
          flash(el);
          return { ok: true, message: `Highlighted ${target.label} on the ${pageLabel(target.page)} page.` };
        }
        case "demo_step": {
          const action = String(args.action ?? "") as DemoAction;
          if (!DEMO_ACTIONS.includes(action)) return { ok: false, message: `Unknown action "${action}".` };
          go("/");
          const ctl = await demoController();
          if (!ctl) return { ok: false, message: "The live flow did not load." };
          const res = ctl(action, typeof args.period === "string" ? args.period : undefined);
          const step = await waitFor('[data-tour="flow-step"]', 1000);
          if (step) step.scrollIntoView({ behavior: "smooth", block: "start" });
          return res;
        }
        default:
          return { ok: false, message: `This page has no tool called "${name}".` };
      }
    };

    const onReady = () => {
      integrationRef.current = new TavusIntegration("tavus-widget");
    };
    const onStarted = () => {
      liveRef.current = true;
    };
    const onEnded = () => {
      liveRef.current = false;
    };
    const onTool = async (e: Event) => {
      const { name, arguments: raw, tool_call_id } = (e as CustomEvent<TavusEventMap["tavus:tool-call"]>).detail;
      let args: Record<string, unknown> = {};
      try {
        args = raw ? JSON.parse(raw) : {};
      } catch {
        /* malformed arguments: the handler reports what is missing */
      }
      let res: DemoResult;
      try {
        res = await run(name, args);
      } catch (err) {
        res = { ok: false, message: err instanceof Error ? err.message : "The page could not do that." };
      }
      if (tool_call_id) {
        integrationRef.current?.sendMessage({
          event_type: "conversation.tool_result",
          properties: { tool_call_id, output: res.message, status: res.ok ? "success" : "error" },
        });
      }
    };

    document.addEventListener("tavus:ready", onReady);
    document.addEventListener("tavus:conversation-started", onStarted);
    document.addEventListener("tavus:conversation-ended", onEnded);
    document.addEventListener("tavus:tool-call", onTool);
    // The element may already be ready if this effect re-runs.
    if (document.querySelector("tavus-widget")?.startConversation) onReady();

    return () => {
      document.removeEventListener("tavus:ready", onReady);
      document.removeEventListener("tavus:conversation-started", onStarted);
      document.removeEventListener("tavus:conversation-ended", onEnded);
      document.removeEventListener("tavus:tool-call", onTool);
    };
  }, [router]);

  // Tell a live agent when the visitor moves to another page; before a call the attribute carries it.
  useEffect(() => {
    if (pathRef.current === path) return;
    pathRef.current = path;
    if (liveRef.current) {
      integrationRef.current?.sendMessage({
        event_type: "conversation.append_llm_context",
        properties: { context: `The visitor is now viewing the "${pageLabel(path)}" page (${path}).` },
      });
    }
  }, [path]);

  if (!DEPLOYMENT_ID) return null;
  return <tavus-widget deployment-id={DEPLOYMENT_ID} override-config={OVERRIDE_CONFIG} conversational-context={contextFor(path)} />;
}
