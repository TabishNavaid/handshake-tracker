import test from "node:test";
import assert from "node:assert/strict";
import { getSignal, addDays } from "../js/signals.js";

const base = { deadline: "2026-02-20", starts: "2026-06-01" };
const ev = (type, date) => ({ type, date });
const at = (today, ...events) => getSignal({ ...base, events: [ev("applied", "2026-02-02"), ...events] }, today).key;

test("future events are not used", () => {
  assert.equal(at("2026-02-10", ev("opened", "2026-02-11")), "applied");
  assert.equal(at("2026-02-11", ev("opened", "2026-02-11")), "review");
});
test("silence before the deadline is not quiet", () => {
  assert.equal(getSignal({ deadline: "2026-05-01", starts: "2026-06-01", events: [ev("applied", "2026-01-01")] }, "2026-04-30").key, "applied");
});
test("goes quiet exactly 30 days after the last sign of life", () => {
  assert.equal(at(addDays("2026-03-01", 29), ev("opened", "2026-03-01")), "review");
  assert.equal(at(addDays("2026-03-01", 30), ev("opened", "2026-03-01")), "quiet");
});
test("a student follow-up does not hide employer silence", () => {
  assert.equal(at("2026-04-10", ev("opened", "2026-02-25"), ev("followup", "2026-04-08")), "quiet");
});
test("an employer decision beats a guess from dates", () => {
  assert.equal(at("2026-06-20", ev("declined", "2026-03-01")), "declined");
  assert.equal(at("2026-06-20"), "over");
});
