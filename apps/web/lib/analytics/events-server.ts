import "server-only";
import { getServerPostHog } from "./posthog-server";

export function serverTrack(
  distinctId: string,
  event: string,
  properties?: Record<string, unknown>
) {
  const ph = getServerPostHog();
  if (!ph) return;
  ph.capture({ distinctId, event, properties });
}
