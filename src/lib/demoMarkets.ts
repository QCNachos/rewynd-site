// Read only the example paths at build time. The game and its randomized
// outcomes stay on /play. No trade, wallet or API data feeds this preview.
import { demoPace, specs } from "../../public/training/scenarios.mjs";

const listings = [
  { id: "spx", ticker: "SPX", name: "S&P 500", question: "How will stocks react to the Fed’s next move?" },
  { id: "btc", ticker: "BTC", name: "Bitcoin", question: "Did Satoshi just move 10,000 BTC?" },
  { id: "nvda", ticker: "NVDA", name: "NVIDIA", question: "Can a revenue beat survive a margin warning?" },
  { id: "wti", ticker: "WTI", name: "Crude oil", question: "What happens if the Strait of Hormuz closes?" },
  { id: "mars", ticker: "Mars", name: "Water on Mars", question: "What is water worth when the ice mine goes dark?" },
];

export const demoMarkets = listings.map((listing) => {
  const spec = specs.find((s) => s.id === listing.id);
  if (!spec) throw new Error(`Unknown demo market: ${listing.id}`);
  const paths = spec.cases.slice(0, 3).map((scenario) => {
    const targets = scenario[4];
    if (!Array.isArray(targets)) throw new Error(`Invalid example path: ${listing.id}`);
    return targets;
  });

  return { ...listing, pace: demoPace(spec), history: spec.history, paths };
});

export type DemoMarket = (typeof demoMarkets)[number];
