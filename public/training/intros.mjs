import { create, F, FORK } from "./market.mjs";

// Zero-based engine IDs. The last four seconds of each download show a
// recording. In the browser the player yields to the actual market at 30s.
export const introSeconds = 30;
export const intros = {
  btc: [
    {id: 1, seed: 2500, traders: 78, price: 97072.91, headline: "Bitcoin recovers to $97,073", final: {traders: 104}},
    {id: 17, seed: 750, traders: 74, price: 95322.42, headline: "Bitcoin falls below $96,000", final: {traders: 87}},
    {id: 19, seed: 8000, traders: 218, price: 96091.47, headline: "Bitcoin trades near $96,000", live: true, liquidity: 59700, longPct: 53, prices: [96091.47,96108,96042,96079,96031,95986,96016,96051,96144,96110,96081,96124,96015,96037,96089,96173,96101,96129,96081,96073,96055,96115,96171,96149,96203,96159,96094,96130,96171,96148,96197], final: {traders: 236, liquidity: 64260, longPct: 53}},
  ],
  spx: [
    {id: 2, seed: 1750, traders: 68, price: 5995.55, headline: "SPX holds just below 6,000", final: {traders: 89}},
    {id: 3, seed: 9500, traders: 196, price: 6026.64, headline: "Stocks rise ahead of the Fed", live: true, liquidity: 65800, longPct: 62, prices: [6026.64,6027,6026,6025,6027,6029,6028,6027,6025,6024,6023,6026,6028,6026,6027,6028,6030,6031,6029,6027,6026.64,6027.25,6025.82,6024.17,6025.91,6027.55,6028.8,6027.01,6028.19,6029.34,6028.72], final: {traders: 208, liquidity: 69370, longPct: 64}},
    {id: 22, seed: 4200, traders: 131, price: 5977.77, headline: "Stocks retreat before the decision", final: {traders: 159}},
  ],
  nvda: [
    {id: 2, seed: 6800, traders: 109, price: 181.44, headline: "NVIDIA rallies into earnings", live: true, liquidity: 36000, longPct: 62, prices: [181.44,181.61,181.49,181.38,181.31,181.34,181.26,181.19,181.42,181.48,181.62,181.68,181.8,181.75,181.61,181.5,181.52,181.37,181.22,181.32,181.44,181.44,181.44,181.26,181.41,181.52,181.61,181.55,181.69,181.77,181.7], final: {traders: 119, liquidity: 37610, longPct: 63}},
    {id: 8, seed: 3200, traders: 82, price: 177.89, headline: "NVIDIA slides into earnings", final: {traders: 100}},
    {id: 9, seed: 1450, traders: 173, price: 179.51, headline: "NVIDIA trades near $180", final: {traders: 204}},
  ],
  wti: [
    {id: 1, seed: 1250, traders: 71, price: 72.39, headline: "Oil falls despite the closure", final: {traders: 90}},
    {id: 13, seed: 7200, traders: 157, price: 74.15, headline: "Oil holds as tankers wait", live: true, liquidity: 37500, longPct: 54, prices: [74.15,74.31,74.49,74.38,74.19,74.04,73.92,73.79,73.88,74.01,74.14,74.11,74.26,74.39,74.31,74.2,74.14,74.09,73.97,74.04,74.15,74.15,74.15,74.21,74.16,74.1,74.18,74.26,74.32,74.25,74.29], final: {traders: 167, liquidity: 39110, longPct: 55}},
    {id: 19, seed: 2600, traders: 54, price: 75.3, headline: "Oil rises as tankers stall", final: {traders: 79}},
  ],
  mars: [
    {id: 3, seed: 3600, traders: 101, price: 235.19, headline: "Water prices fall despite the outage", final: {traders: 127}},
    {id: 14, seed: 8400, traders: 211, price: 241.4, headline: "Water prices hold as pumps go silent", live: true, liquidity: 69900, longPct: 59, prices: [241.4,242.1,243.19,243.8,242.9,241.34,240.6,239.16,238.98,239.67,240.18,241.03,240.59,241.43,242.32,241.65,240.99,240.24,239.94,240.73,241.4,241.4,241.4,241.91,241.66,241.22,242.04,242.46,243.01,242.7,242.89], final: {traders: 221, liquidity: 71510, longPct: 60}},
    {id: 23, seed: 2250, traders: 114, price: 247.14, headline: "Water prices spike on Mars", final: {traders: 136}},
  ],
};

export function clipPath(market, id) {
  return `/training/clips/${market}-${String(id + 1).padStart(3, "0")}.mp4`;
}

// Only the three featured openings are fixed. The other 22 paths, news and
// settlement still come from the simulation. Preserve the common history.
export function createDemo(spec) {
  const world = create(spec);
  const cards = intros[spec.id];
  world.ids = cards.map(card => card.id);
  const paces = ["steady", "fast"];
  for (const card of cards) {
    const { id, live, seed, price, headline, traders, liquidity, longPct } = card;
    world.paces[id] = live ? "slow" : paces.shift();
    world.activity[id] = { headline, traders, liquidity: liquidity ?? seed, longPct };
    const path = world.lines[id];
    const change = q => (q / spec.base - 1) * 100;
    const shift = change(price) - path[F];
    for (let t = FORK + 1; t <= F; t++) {
      path[t] += shift * (t - FORK) / (F - FORK);
    }
    // One pre-news tick per second of the live clip. Blend the recorded
    // endpoint back into the generated path before the first bulletin.
    if (live) card.prices.forEach((q, i) => { path[F + i] = change(q); });
    const last = F + (live ? introSeconds : 0);
    const delta = path[last] - path[last + 1];
    for (let t = last + 1; t < world.times[0]; t++) {
      path[t] += delta * Math.max(0, 1 - (t - last) / 12);
    }
  }
  return world;
}

export function enterMarket(world, card, elapsed) {
  const seconds = Math.min(introSeconds, Math.max(0, elapsed));
  world.pos = F + (card.live ? seconds : 0);
  const activity = world.activity[card.id];
  if (seconds === introSeconds) Object.assign(activity, card.final);
  else if (card.live) {
    // Keep the simulated tape in sync when skipping partway through a clip.
    const btc = world.s.id === "btc";
    const spx = world.s.id === "spx";
    const t = btc ? seconds : Math.max(0, seconds - (spx ? 20 : 21.5));
    activity.traders += Math.floor(t * (btc ? 0.62 : 1.25));
    activity.longPct += Math.round(2 * Math.sin(Math.floor(t) * 0.84));
    activity.liquidity += Math.floor(t / (btc ? 3 : 2)) * (btc ? 390 : spx ? 670 : 510)
      + Math.round(Math.sin(Math.floor(t) * 1.3) * (btc ? 68 : 52)) * 10;
  }
}
