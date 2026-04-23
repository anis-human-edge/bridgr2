"use client";

import { useCallback, useRef, useEffect, useState } from "react";

const PRESETS = [
  { label: "18+", min: 18, max: 65 },
  { label: "18-34", min: 18, max: 34 },
  { label: "25-44", min: 25, max: 44 },
  { label: "35-54", min: 35, max: 54 },
  { label: "45+", min: 45, max: 65 },
];

interface DualHandleSliderProps {
  min?: number;
  max?: number;
  valueMin: number;
  valueMax: number;
  onChange: (min: number, max: number) => void;
}

export function DualHandleSlider({
  min = 13,
  max = 65,
  valueMin,
  valueMax,
  onChange,
}: DualHandleSliderProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<"min" | "max" | null>(null);

  const clamp = useCallback(
    (v: number) => Math.min(max, Math.max(min, Math.round(v))),
    [min, max]
  );

  const getValueFromPosition = useCallback(
    (clientX: number) => {
      if (!trackRef.current) return min;
      const rect = trackRef.current.getBoundingClientRect();
      const pct = (clientX - rect.left) / rect.width;
      return clamp(min + pct * (max - min));
    },
    [min, max, clamp]
  );

  const handlePointerDown = (handle: "min" | "max") => (e: React.PointerEvent) => {
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDragging(handle);
  };

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      if (!dragging) return;
      const val = getValueFromPosition(e.clientX);
      if (dragging === "min") {
        onChange(Math.min(val, valueMax - 1), valueMax);
      } else {
        onChange(valueMin, Math.max(val, valueMin + 1));
      }
    },
    [dragging, getValueFromPosition, onChange, valueMin, valueMax]
  );

  const handlePointerUp = useCallback(() => {
    setDragging(null);
  }, []);

  useEffect(() => {
    if (!dragging) return;
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
    };
  }, [dragging, handlePointerMove, handlePointerUp]);

  const minPct = ((valueMin - min) / (max - min)) * 100;
  const maxPct = ((valueMax - min) / (max - min)) * 100;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="number"
          value={valueMin}
          onChange={(e) => {
            const v = clamp(Number(e.target.value));
            onChange(Math.min(v, valueMax - 1), valueMax);
          }}
          className="w-16 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-2 py-1.5 text-center font-mono text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
          min={min}
          max={valueMax - 1}
        />
        <div ref={trackRef} className="relative h-2 flex-1 cursor-pointer rounded-full bg-bg-card">
          <div
            className="absolute h-full rounded-full bg-amber-gold/40"
            style={{ left: `${minPct}%`, width: `${maxPct - minPct}%` }}
          />
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-amber-gold bg-bg-panel active:cursor-grabbing"
            style={{ left: `${minPct}%` }}
            onPointerDown={handlePointerDown("min")}
          />
          <div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 cursor-grab rounded-full border-2 border-amber-gold bg-bg-panel active:cursor-grabbing"
            style={{ left: `${maxPct}%` }}
            onPointerDown={handlePointerDown("max")}
          />
        </div>
        <input
          type="number"
          value={valueMax}
          onChange={(e) => {
            const v = clamp(Number(e.target.value));
            onChange(valueMin, Math.max(v, valueMin + 1));
          }}
          className="w-16 rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-2 py-1.5 text-center font-mono text-sm text-text-primary focus:border-[var(--form-focus)] focus:outline-none"
          min={valueMin + 1}
          max={max}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => onChange(p.min, p.max)}
            className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
              valueMin === p.min && valueMax === p.max
                ? "bg-amber-gold text-bg-base"
                : "border border-[var(--form-border-color)] text-text-secondary hover:border-amber-gold/50"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </div>
  );
}
