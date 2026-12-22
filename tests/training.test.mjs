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
      const { traders, liquidity, longPct } = run.activity[id];
      assert.ok(Number.isInteger(liquidity) && liquidity > 0);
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

  for (const pace of Object.keys(spec.secondsByPace)) {
    test(`${spec.id}: ${pace} card keeps news hidden and settles at the selected pace`, () => {
      const run = create(spec);
      const [first, second, third] = run.times;
      assert.ok(F < first && first < second && second < third && third < N);
      if (spec.scheduled) assert.equal(first, 120);
      assert.equal(run.lines.length, 25);
      assert.equal(order(run, 1), false);
      run.me = run.ids.find((id) => run.paces[id] === pace);
      assert.equal(run.paces[run.me], pace);
      run.running = true;
      const durationMs = spec.secondsByPace[pace] * 1000;
      const msPerTick = durationMs / (N - F);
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
      if (pace === "slow") {
        const line = run.lines[run.me];
        const jump = line[first + 3] - line[first];
        assert.ok(Math.abs(jump) >= (spec.hi - spec.lo) * 0.119);
        assert.ok(Math.abs(line[second] - line[first]) < Math.abs(jump));
      }
      run.running = false;
      advance(run, 5000);
      assert.equal(run.pos, first);
      run.running = true;
      advance(run, durationMs - (first - F) * msPerTick - 1);
      assert.equal(run.done, false);
      advance(run, 1);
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
  advance(run, (1000 * run.s.secondsByPace[run.paces[run.me]]) / (N - F));
  assert.equal(openProfit(run), Math.round(100000 * (run.s.base / opening - 1)) / 100);
  assert.ok(openProfit(run) < 0);
});

test("long, flip and automatic close use the displayed quotes and settle only once", () => {
  const run = create(specs[0]);
  run.me = run.ids[0];
  run.running = true;
  // Replace the randomized return path with a controlled 0%, +10%, -1% example.
  run.releases = [];
  run.lines[run.me] = Array(N + 1).fill(0);
  run.lines[run.me][F + 1] = 10;
  run.lines[run.me][N] = -1;
  assert.ok(order(run, 1));
  assert.equal(order(run, 1), false);
  advance(run, (run.s.secondsByPace[run.paces[run.me]] * 1000) / (N - F));
  assert.equal(openProfit(run), 100);
  assert.ok(order(run, 0));
  assert.ok(order(run, -1));
  run.running = false;
  advance(run, 5000);
  assert.equal(run.pos, F + 1);
  run.running = true;
  advance(run, 120000);
  assert.equal(run.trade.realized, 200);
  assert.equal(run.trade.side, 0);
  advance(run, 1000);
  assert.equal(run.trade.realized, 200);
  assert.deepEqual(
    run.marks.map((m) => m.side),
    [1, 0, -1, 0],
  );
});

test("every market offers three hidden paces and an opening brief", () => {
  assert.equal(demoPace.briefingSeconds, 10);
  for (const spec of specs) {
    const { fast, steady, slow } = spec.secondsByPace;
    assert.ok(0 < fast && fast < steady && steady < slow && slow <= 120);
    assert.ok(spec.briefing.story);
    const run = create(spec);
    const byPrice = [...run.ids].sort((a, b) => quoteAt(run, a) - quoteAt(run, b));
    const headlines = byPrice.map((id) => run.activity[id].headline);
    assert.deepEqual(headlines, spec.briefing.headlines);
    assert.equal(new Set(headlines).size, 3);
    assert.deepEqual(run.ids.map((id) => run.paces[id]).sort(), ["fast", "slow", "steady"]);
  }
  const mars = specs.find((spec) => spec.id === "mars");
  assert.equal(mars.duration, "180 days");
  assert.equal(mars.minutes / 1440, 180);
});
