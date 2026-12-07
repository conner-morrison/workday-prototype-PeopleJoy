"use client";

import { useEffect, useRef } from "react";

type Props = { onChange: (dataUrl: string | null) => void; clearKey: number };

/** Hand-drawn signature capture. Emits a PNG data URL after each stroke. */
export default function SignaturePad({ onChange, clearKey }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const r = c.getBoundingClientRect();
    c.width = r.width * 2;
    c.height = r.height * 2;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    ctx.scale(2, 2);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1a2b6d";
    let down = false;
    const pt = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      return [e.clientX - b.left, e.clientY - b.top] as const;
    };
    const onDown = (e: PointerEvent) => {
      down = true;
      c.setPointerCapture(e.pointerId);
      const [x, y] = pt(e);
      ctx.beginPath();
      ctx.moveTo(x, y);
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const [x, y] = pt(e);
      ctx.lineTo(x, y);
      ctx.stroke();
    };
    const onUp = () => {
      if (!down) return;
      down = false;
      onChange(c.toDataURL());
    };
    c.addEventListener("pointerdown", onDown);
    c.addEventListener("pointermove", onMove);
    c.addEventListener("pointerup", onUp);
    c.addEventListener("pointercancel", onUp);
    return () => {
      c.removeEventListener("pointerdown", onDown);
      c.removeEventListener("pointermove", onMove);
      c.removeEventListener("pointerup", onUp);
      c.removeEventListener("pointercancel", onUp);
    };
  }, [onChange, clearKey]);

  return <canvas key={clearKey} ref={ref} aria-label="Draw signature here" />;
}
