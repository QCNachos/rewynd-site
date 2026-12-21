import test from "node:test";
import assert from "node:assert/strict";
import { F, N, create, advance, order, openProfit, quoteAt } from "../public/training/market.mjs";
import { demoPace, specs } from "../public/training/scenarios.mjs";

for (const spec of specs) {
  test(`${spec.id}: outcomes stay hidden until the release and all 25 paths settle`, () => {
    const run = create(spec);
    const [first, second, third] = run.times;
    assert.ok(F < first && first < second && second < third && third < N);
    if (spec.scheduled) assert.equal(first, 120);
    assert.equal(run.lines.length, 25);
    assert.equal(order(run, 1), false);
    run.me = 1;
    run.running = true;
    const msPerTick = (spec.seconds * 1000) / (N - F);
    for (const path of run.lines) {
      assert.deepEqual(path.slice(0, F + 1), run.lines[0].slice(0, F + 1));
      assert.equal(path.length, first + 1);
    }
    assert.equal(quoteAt(run, run.me), spec.base);
    advance(run, (first - F) * msPerTick - 1);
    assert.equal(run.releases, null);
    advance(run, 1);
    assert.equal(run.releases.length, 25);
    assert.equal(new Set(run.ids.map((i) => run.releases[i][0])).size, 3);
    assert.ok(run.lines.every((path) => path.length === N + 1 && path.every(Number.isFinite)));
    advance(run, spec.seconds * 1000);
    assert.ok(run.done);
    assert.equal(run.pos, N);
    assert.equal(run.trade.realized, 0);
    assert.equal(order(run, -1), false);
  });
}

test("long, flip and automatic close use the displayed quotes and settle only once", () => {
  const run = create(specs[0]);
  run.me = 0;
  run.running = true;
  // Replace the randomized return path with a controlled 0%, +10%, -1% example.
  run.releases = [];
  run.lines[0] = Array(N + 1).fill(0);
  run.lines[0][F + 1] = 10;
  run.lines[0][N] = -1;
  assert.ok(order(run, 1));
  assert.equal(order(run, 1), false);
  advance(run, (run.s.seconds * 1000) / (N - F));
  assert.equal(openProfit(run), 100);
  assert.ok(order(run, 0));
  assert.ok(order(run, -1));
  run.running = false;
  advance(run, 5000);
  assert.equal(run.pos, F + 1);
  run.running = true;
  advance(run, 60000);
  assert.equal(run.trade.realized, 200);
  assert.equal(run.trade.side, 0);
  advance(run, 1000);
  assert.equal(run.trade.realized, 200);
  assert.deepEqual(
    run.marks.map((m) => m.side),
    [1, 0, -1, 0],
  );
});

test("preview speeds describe the market time per second of demo playback", () => {
  assert.deepEqual(
    Object.fromEntries(specs.map((spec) => [spec.id, demoPace(spec)])),
    { spx: "3m 20s", btc: "1h 20m", nvda: "3h", wti: "16h", mars: "3.6 days" },
  );
  const mars = specs.find((spec) => spec.id === "mars");
  assert.equal(mars.duration, "180 days");
  assert.equal(mars.minutes / 1440, 180);
});
