import test from "node:test";
import assert from "node:assert/strict";
import { matchesFortParkerAlertText } from "./fishing-fort-parker-alert-matcher.mjs";

const currentAlert = [
  "Boat Ramp Closure",
  "Dec. 29, 2026 - The day-use boat ramp, Navasota boat ramp, and kayak and canoe rentals are closed due to low lake level.",
  "Fishing Piers Closed",
  "Jan. 7, 2025 - Both fishing piers are closed.",
].join(" ");

test("preserves both TPWD Fort Parker ramp closures, rental closure and pier closures with exact official dates", () => {
  assert.equal(matchesFortParkerAlertText(currentAlert), true);
});

test("missing or changed date, pier closure or wrong river fails closed", () => {
  for (const stale of [
    currentAlert.replace("Dec. 29, 2026", "Dec. 28, 2026"),
    currentAlert.replace("day-use boat ramp, ", ""),
    currentAlert.replace("Navasota boat ramp", "different boat ramp"),
    currentAlert.replace("kayak and canoe rentals", "kayak rentals"),
    currentAlert.replace("are closed due to low lake level", "are open"),
    currentAlert.replace("Jan. 7, 2025", "Jan. 8, 2025"),
    currentAlert.replace("Both fishing piers are closed", "Both fishing piers are now open"),
    "The Navasota River boat ramp will be closed from Oct. 19, 2026 to Jan. 10, 2027 for road work. Jan. 7, 2025 - Both fishing piers are closed.",
    "The park is open and fishing is allowed.",
  ]) assert.equal(matchesFortParkerAlertText(stale), false, stale);
});
