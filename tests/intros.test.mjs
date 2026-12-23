import { test } from "node:test";
import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { createDemo, intros, introSeconds, clipPath, enterMarket } from "../public/training/intros.mjs";
import { specs } from "../public/training/scenarios.mjs";
import { F, advance, order, quoteAt } from "../public/training/market.mjs";

const asset = path => statSync(new URL("../public" + path, import.meta.url)).size;
for (const spec of specs) {
  test(spec.id + " has three playable intros with matching quotes and trading state", () => {
    const cards = intros[spec.id];
    assert.equal(new Set(cards.map(card => card.id)).size, 3);
    assert.equal(cards.filter(card => card.live).length, 1);
    for (const card of cards) {
      const { id, live } = card;
      assert.ok(asset(clipPath(spec.id, id)) > 100000);
      assert.ok(asset("/training/clips/" + (live ? "live.wav" : "open.wav")) > 44);
      const run = createDemo(spec);
      assert.deepEqual(run.ids, cards.map(c => c.id));
      assert.equal(quoteAt(run, id), card.price);
      assert.equal(run.activity[id].traders, card.traders);
      assert.equal(order(run, 1), false);
      if (live) {
        assert.equal(card.prices.length, introSeconds + 1);
        for (let i = 0; i <= introSeconds; i++) {
          const skipped = createDemo(spec);
          enterMarket(skipped, card, i);
          assert.equal(quoteAt(skipped, id), card.prices[i]);
          assert.ok(skipped.pos < skipped.times[0]);
          assert.equal(skipped.releases, null);
        }
      } else {
        assert.ok(card.final.traders > card.traders);
      }
      enterMarket(run, card, introSeconds);
      assert.equal(run.activity[id].traders, card.final.traders);
      assert.equal(run.pos, F + (live ? introSeconds : 0));
      assert.equal(quoteAt(run, id), live ? card.prices.at(-1) : card.price);
      run.me = id;
      run.running = true;
      assert.ok(order(run, 1));
      assert.equal(run.trade.entry, quoteAt(run, id));
      advance(run, 121000);
      assert.ok(run.done);
      assert.equal(run.trade.side, 0);
      assert.ok(Number.isFinite(run.trade.realized));
    }
  });
}
