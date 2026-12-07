"use client";

import { useEffect, useState } from "react";
import { CHECKLIST } from "@/lib/data";

const KEY = "pslf-cl";
const TOTAL = CHECKLIST.reduce((n, [, items]) => n + items.length, 0);

export default function Checklist() {
  const [ticks, setTicks] = useState<Record<string, boolean>>({});

  useEffect(() => {
    try {
      setTicks(JSON.parse(localStorage.getItem(KEY) ?? "{}"));
    } catch {
      /* storage unavailable: start empty */
    }
  }, []);

  const save = (next: Record<string, boolean>) => {
    setTicks(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  };

  const done = Object.values(ticks).filter(Boolean).length;
  const pct = Math.round((done / TOTAL) * 100);

  return (
    <>
      <div className="card" style={{ marginBottom: 18 }} data-tour="checklist-progress">
        <div className="meter-head">
          <b>{pct}% ready · {done} of {TOTAL}</b>
          <button className="btn" type="button" onClick={() => save({})}>Clear ticks</button>
        </div>
        <div className="meter"><i style={{ width: `${pct}%` }} /></div>
      </div>
      <div className="cl" data-tour="checklist">
        {CHECKLIST.map(([group, items], gi) => (
          <fieldset key={group}>
            <legend>{group}</legend>
            {items.map((item, ii) => {
              const k = `${gi}-${ii}`;
              return (
                <label key={k} htmlFor={`c${k}`}>
                  <input type="checkbox" id={`c${k}`} checked={!!ticks[k]} onChange={(e) => save({ ...ticks, [k]: e.target.checked })} />
                  <span>{item}</span>
                </label>
              );
            })}
          </fieldset>
        ))}
      </div>
    </>
  );
}
