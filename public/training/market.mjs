// Histories share a reference quote at FORK, then diverge before trading starts at F.
export const F = 60,
  FORK = F / 2,
  N = 240,
  amount = 1000;
export function value(line, t) {
  const i = Math.floor(t);
  return line[i] + ((line[i + 1] ?? line[i]) - line[i]) * (t - i);
}
const random = () => Math.random(),
  jitter = () => random() - 0.5;
export const empty = () => ({ side: 0, realized: 0, count: 0 });
// Interpolate between story beats with random variation that converges on each target.
function segment(p, targets, count, vol) {
  for (const b of targets) {
    let x = p.at(-1);
    for (let n = count; n > 0; n--) {
      x += (b - x) / n + jitter() * vol * Math.sqrt(1 - 1 / n);
      p.push(n === 1 ? b : x);
    }
  }
}
function bridge(p, targets, end, vol) {
  const start = p.length - 1;
  targets.forEach((v, k) => {
    const target = start + Math.round(((end - start) * (k + 1)) / targets.length);
    segment(p, [v], target - p.length + 1, vol);
  });
}
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function create(s) {
  const span = s.hi - s.lo,
    common = [s.history[0]];
  bridge(common, s.history.slice(1), FORK, span * 0.032);
  // Separate price bands keep all 25 quotes distinct even at display precision.
  // Offer a falling, a roughly flat and a rising history in random instance order.
  const levels = shuffle(Array.from({ length: 25 }, (_, i) => (i - 12 + jitter() * 0.5) / 12.25));
  const candidates = shuffle([...levels.keys()]);
  const ids = [
    candidates.find((i) => levels[i] < -0.5),
    candidates.find((i) => Math.abs(levels[i]) < 0.2),
    candidates.find((i) => levels[i] > 0.5),
  ].sort((a, b) => a - b);
  // The three featured worlds always offer one of each pace, regardless of
  // their randomized IDs. The other paths also vary in how they react to news.
  const options = shuffle(Object.keys(s.secondsByPace));
  const paces = levels.map((_, i) => options[i % options.length]);
  ids.forEach((id, slot) => { paces[id] = options[slot]; });
  const activity = levels.map((v) => {
    const traders = 65 + Math.floor(random() * 176);
    const longs = Math.round(traders * (0.5 + v * 0.12 + jitter() * 0.14));
    // Simulated opening liquidity for display only. Fills still use the quoted price.
    const liquidity = 100 * Math.round(traders * (1 + random() * 2.5));
    // Match the opening band shown on the card without consulting future news.
    const headline = s.briefing.headlines[v < -0.5 ? 0 : v > 0.5 ? 2 : 1];
    return { traders, liquidity, headline, longPct: Math.round((100 * longs) / traders) };
  });
  const times =
    s.symbol === "NVDA"
      ? [120, 152 + Math.floor(6 * random()), 219 + Math.floor(5 * random())]
      : s.scheduled
        ? [120, 180, 212]
        : [
            F + 42 + Math.floor(31 * random()),
            F + 96 + Math.floor(random() * 19),
            F + 142 + Math.floor(random() * 14),
          ];
  const lines = levels.map((level, id) => {
    const p = common.slice(),
      targets = [];
    const opening = level * s.openRange;
    // Keep every sparkline on the actual price path and independent of the news draw.
    const leadIn = Array.from({ length: 5 }, (_, i) =>
      opening * ((i + 1) / 6) + jitter() * s.openRange * 0.55,
    );
    bridge(p, [...leadIn, opening], F, s.openRange * 0.22);
    // Slow sessions consolidate around the opening quote before the news.
    const pace = paces[id];
    const noise = { fast: 1, steady: 0.6, slow: 0.24 }[pace];
    let v = opening;
    for (let n = 0; n < 6; n++) {
      v = 0.68 * v + jitter() * span * 0.075;
      const drift = s.symbol === "BTC" ? 0.13 * (n + 1) : 0;
      targets.push(opening + (v - drift - opening) * noise);
    }
    bridge(p, targets, times[0], span * 0.026 * noise);
    return p;
  });
  return {
    s,
    lines,
    times,
    ids,
    paces,
    activity,
    me: null,
    reveal: 0,
    pos: F,
    running: false,
    done: false,
    releases: null,
    trade: empty(),
    marks: [],
    selected: -1,
  };
}

// Keep the scripted price at each bulletin boundary, but vary how we reach it.
function reaction(p, targets, end, span, pace, first) {
  const start = p.at(-1);
  const close = targets.at(-1);
  const length = end - p.length + 1;
  if (pace === "slow" && first) {
    // A surprise, a partial retracement, then a narrow range until the update.
    const direction = Math.sign(targets[0] - start) || 1;
    const jump = Math.max(Math.abs(close - start) * 1.35, span * (0.12 + random() * 0.05));
    const peak = start + direction * jump;
    segment(p, [peak], 3, span * 0.012);
    segment(p, [close], Math.round(length * 0.24), span * 0.016);
    bridge(p, [close, close, close], end, span * 0.009);
  } else if (pace === "slow") {
    // Later bulletins reprice more gradually and leave time to trade the range.
    segment(p, [close], Math.round(length * (0.32 + random() * 0.4)), span * 0.013);
    bridge(p, [close, close], end, span * 0.009);
  } else if (pace === "steady") {
    // Follow the broader move, smoothing out the smaller scripted reversals.
    bridge(p, targets.map((v, i) => {
      const trend = start + (close - start) * (i + 1) / targets.length;
      return v * 0.4 + trend * 0.6;
    }), end, span * 0.016);
  } else {
    bridge(p, targets, end, span * 0.029);
  }
}

// Draw outcomes only at release time, independently of the opening conditions.
function announce(state) {
  const { s, lines, ids } = state,
    span = s.hi - s.lo;
  const deck = shuffle(Array.from({ length: lines.length }, (_, i) => i % s.cases.length));
  // Give the three on-screen instances distinct headlines. Other draws can share
  // the same headline and have different guidance, follow-up news and returns.
  const seen = new Set();
  for (const id of ids) {
    if (seen.has(s.cases[deck[id]][0])) {
      const j = deck.findIndex((k, n) => !ids.includes(n) && !seen.has(s.cases[k][0]));
      [deck[id], deck[j]] = [deck[j], deck[id]];
    }
    seen.add(s.cases[deck[id]][0]);
  }
  state.releases = deck.map((i) => s.cases[i]);
  lines.forEach((p, i) => {
    const scale = 1 + jitter() * 0.17,
      base = p[state.times[0]];
    const targets = state.releases[i][4].map(
      (v, k) => v * scale + span * 0.037 * jitter() + base * 0.55 * (1 - k / 12),
    );
    [...state.times.slice(1), N].forEach((end, n) => {
      const z = targets.slice(n * 4, n * 4 + 4);
      if (n === 0 && state.paces[i] === "fast" && s.symbol !== "WTI" && s.symbol !== "H₂O") {
        segment(p, [z.shift()], 3, span * 0.022);
      }
      reaction(p, z, end, span, state.paces[i], n === 0);
    });
  });
}

const fixed = (v) => Math.round(v * 100) / 100;

export function quoteAt(state, id, at = state.pos) {
  return fixed(state.s.base * (1 + value(state.lines[id], at) / 100));
}

export function marketReturn(state, id) {
  return (quoteAt(state, id) / quoteAt(state, id, F) - 1) * 100;
}

export function openProfit(state) {
  const { side, entry } = state.trade;
  return side ? fixed(amount * side * (quoteAt(state, state.me) / entry - 1)) : 0;
}

// One fixed-size virtual position per instance. Flips close then re-enter at the same tick.
export function order(state, side) {
  const t = state.trade;
  if (state.me === null || state.done || (side && t.side) || (!side && !t.side)) return false;
  if (side) {
    Object.assign(t, { entry: quoteAt(state, state.me), side, count: t.count + 1, at: state.pos });
  } else {
    t.realized = fixed(t.realized + openProfit(state));
    t.side = 0;
  }
  state.marks.push({ t: state.pos, side });
  return true;
}

export function advance(state, elapsedMs) {
  if (!state.running || state.done) return;
  // One simulated clock keeps the comparison aligned to the same news markers.
  const seconds = state.s.secondsByPace[state.paces[state.me]];
  state.pos = Math.min(N, state.pos + (elapsedMs * (N - F)) / (1000 * seconds));
  // Avoid drifting just below a scheduled release after fractional animation frames.
  if (Math.abs(state.pos - Math.round(state.pos)) < 1e-7) state.pos = Math.round(state.pos);
  if (!state.releases && state.pos >= state.times[0]) announce(state);
  if (state.pos === N) {
    if (state.trade.side) order(state, 0);
    state.running = false;
    state.done = true;
  }
}
