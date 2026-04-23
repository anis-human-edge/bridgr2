"use client";

import { useRef, useCallback, useState } from "react";

export function useAutoSave(
  saveFn: () => Promise<void>,
  debounceMs = 800
) {
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  const trigger = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(async () => {
      setSaving(true);
      try {
        await saveFn();
        setLastSaved(new Date());
      } catch {
        // Error handled by caller
      } finally {
        setSaving(false);
      }
    }, debounceMs);
  }, [saveFn, debounceMs]);

  return { trigger, saving, lastSaved };
}
