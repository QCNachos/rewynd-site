import test from "node:test";
import assert from "node:assert/strict";
import { F, FORK, N, create, advance, order, openProfit, quoteAt, marketReturn } from "../public/training/market.mjs";
import { demoPace, specs } from "../public/training/scenarios.mjs";

for (const spec of specs) {
  test(`${spec.id}: distinct openings branch from one reference before any outcomes exist`, () => {
    const run = create(spec);
    assert.equal(run.releases, null);
    const openings = run.lines.map((path, id) => {
      assert.deepEqual(path.slice(0, FORK + 1), run.lines[0].slice(0, FORK + 1));
      assert.equal(quoteAt(run, id, FORK), spec.base);
      assert.ok(Math.abs(path[F]) <= spec.openRange);
      assert.equal(marketReturn(run, id), 0);
      const { traders, longPct } = run.activity[id];
      assert.ok(Number.isInteger(traders) && traders > 0);
      assert.ok(Number.isInteger(longPct) && longPct > 0 && longPct < 100);
      return quoteAt(run, id);
    });
    assert.equal(new Set(openings).size, 25);
    assert.equal(new Set(run.ids).size, 3);
    const moves = run.ids.map((id) => run.lines[id][F] / spec.openRange);
    assert.ok(moves.some((v) => v < -0.5));
    assert.ok(moves.some((v) => v > 0.5));
    assert.ok(moves.some((v) => Math.abs(v) < 0.2));
  });

  test(`${spec.id}: outcomes stay hidden until the release and all 25 paths settle`, () => {
    const run = create(spec);
    const [first, second, third] = run.times;
    assert.ok(F < first && first < second && second < third && third < N);
    if (spec.scheduled) assert.equal(first, 120);
    assert.equal(run.lines.length, 25);
    assert.equal(order(run, 1), false);
    run.me = run.ids[1];
    run.running = true;
    const msPerTick = (spec.seconds * 1000) / (N - F);
    const histories = run.lines.map((path) => {
      assert.equal(path.length, first + 1);
      return path.slice(0, F + 1);
    });
    const openings = run.lines.map((_, id) => quoteAt(run, id));
    advance(run, (first - F) * msPerTick - 1);
    assert.equal(run.releases, null);
    advance(run, 1);
    assert.equal(run.releases.length, 25);
    assert.equal(new Set(run.ids.map((i) => run.releases[i][0])).size, 3);
    assert.ok(run.lines.every((path) => path.length === N + 1 && path.every(Number.isFinite)));
    advance(run, spec.seconds * 1000);
    assert.ok(run.done);
    assert.equal(run.pos, N);
    for (const [id, path] of run.lines.entries()) {
      assert.deepEqual(path.slice(0, F + 1), histories[id]);
      assert.equal(quoteAt(run, id, F), openings[id]);
      assert.equal(marketReturn(run, id), (quoteAt(run, id) / openings[id] - 1) * 100);
      assert.ok(run.releases[id][5].length > 0);
    }
    assert.equal(run.trade.realized, 0);
    assert.equal(order(run, -1), false);
  });
}

test("a position uses the selected opening quote and measures profit only after the fill", () => {
  const run = create(specs[0]);
  run.me = run.ids.find((id) => run.lines[id][F] > 0.2);
  const opening = quoteAt(run, run.me);
  assert.ok(opening > run.s.base);
  run.running = true;
  assert.ok(order(run, 1));
  assert.equal(run.trade.entry, opening);
  assert.equal(openProfit(run), 0);
  // Returning to the shared reference is a loss for this long.
  run.lines[run.me][F + 1] = 0;
  advance(run, (1000 * run.s.seconds) / (N - F));
  assert.equal(openProfit(run), Math.round(100000 * (run.s.base / opening - 1)) / 100);
  assert.ok(openProfit(run) < 0);
});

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
