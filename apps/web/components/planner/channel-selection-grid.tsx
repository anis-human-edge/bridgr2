"use client";

import { useState } from "react";

const CHANNELS = [
  "TikTok Shop",
  "Instagram/Reels",
  "Amazon",
  "Own Website",
  "Retail/Pop-up",
  "YouTube",
  "Creator/Affiliate",
  "Email/CRM",
  "Other",
];

interface ChannelSelectionGridProps {
  selected: string[];
  otherValue: string;
  onSelectedChange: (channels: string[]) => void;
  onOtherChange: (value: string) => void;
}

export function ChannelSelectionGrid({
  selected,
  otherValue,
  onSelectedChange,
  onOtherChange,
}: ChannelSelectionGridProps) {
  const [showOther, setShowOther] = useState(selected.includes("Other"));

  function toggle(channel: string) {
    if (channel === "Other") {
      const next = !showOther;
      setShowOther(next);
      if (next) {
        onSelectedChange([...selected, "Other"]);
      } else {
        onSelectedChange(selected.filter((c) => c !== "Other"));
        onOtherChange("");
      }
      return;
    }
    if (selected.includes(channel)) {
      onSelectedChange(selected.filter((c) => c !== channel));
    } else {
      onSelectedChange([...selected, channel]);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2">
        {CHANNELS.map((ch) => (
          <button
            key={ch}
            type="button"
            onClick={() => toggle(ch)}
            className={`rounded-[var(--form-radius)] border px-3 py-2.5 text-sm transition-colors ${
              selected.includes(ch)
                ? "border-amber-gold bg-amber-gold/10 text-amber-gold"
                : "border-[var(--form-border-color)] text-text-secondary hover:border-amber-gold/30"
            }`}
          >
            {ch}
          </button>
        ))}
      </div>
      {showOther && (
        <input
          type="text"
          value={otherValue}
          onChange={(e) => onOtherChange(e.target.value)}
          placeholder="Describe your channel"
          className="w-full rounded-[var(--form-radius)] border border-[var(--form-border-color)] bg-bg-panel px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-[var(--form-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--form-focus)]"
        />
      )}
    </div>
  );
}
