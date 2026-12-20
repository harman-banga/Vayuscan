import { CorridorState } from "@/types/corridor";

export const SYNC_CHANNEL_NAME = "vayuscan-corridor-sync";
export const STORAGE_KEY = "vayuscan_corridor_state_v2";

export function persistCorridorState(state: CorridorState): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browser contexts
  }
}

export function loadPersistedCorridorState(): CorridorState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CorridorState;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !parsed.zones ||
      typeof parsed.zones["mysore-palace"]?.lat !== "number"
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function broadcastCorridorState(
  channel: BroadcastChannel | null,
  state: CorridorState
): void {
  persistCorridorState(state);
  if (channel) {
    try {
      channel.postMessage({ type: "STATE_UPDATE", payload: state });
    } catch {
      // Ignore closed channel errors
    }
  }
}
