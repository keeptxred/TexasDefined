type TimerHandle = ReturnType<typeof setTimeout>;
type DeadlineClock = { set: (fn: () => void, milliseconds: number) => TimerHandle; clear: (handle: TimerHandle) => void };
const realClock: DeadlineClock = { set: (fn, ms) => setTimeout(fn, ms), clear: handle => clearTimeout(handle) };

/** A reader deadline must settle visible state even when an aborted fetch never
 * rejects. Only the first successful/failed/timeout outcome may update state. */
export function createCountyLookupDeadline(controller: AbortController, onTimeout: () => void, milliseconds: number, clock = realClock) {
  let state: "pending" | "settled" | "timed-out" | "disposed" = "pending";
  const timer = clock.set(() => {
    if (state !== "pending") return;
    state = "timed-out";
    controller.abort();
    onTimeout();
  }, milliseconds);
  return {
    settle() {
      if (state !== "pending") return false;
      state = "settled";
      clock.clear(timer);
      return true;
    },
    dispose() {
      if (state === "disposed") return;
      state = "disposed";
      clock.clear(timer);
      controller.abort();
    },
  };
}
