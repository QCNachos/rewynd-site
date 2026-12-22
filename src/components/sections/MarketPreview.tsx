import { ArrowUpRight } from "lucide-react";
import type { DemoMarket } from "@/lib/demoMarkets";

const colors = ["#00ff88", "#85dfff", "#c6a8ff"];

function Timeline({ market }: { market: DemoMarket }) {
  const { paths, history } = market;
  const limit = Math.max(...[...history, ...paths.flat()].map(Math.abs));
  const y = (value: number) => 100 - (78 * value) / limit;
  const points = (values: number[], start: number, end: number) =>
    values.map((v, i) => `${start + (end - start) * i / (values.length - 1)},${y(v)}`).join(" ");

  return (
    <svg className="w-full" role="img" viewBox="0 0 420 206" fill="none"
      aria-label={`Three illustrative ${market.name} paths branch from the same reference price.`}>
      <path d="M0 30H420M0 65H420M0 100H420M0 135H420M0 170H420M48 20V180M192 20V180M264 20V180M336 20V180"
        stroke="white" strokeOpacity=".09" strokeDasharray="2 4" />
      <path d="M120 22V180" stroke="white" strokeOpacity=".4" strokeDasharray="2 4" />
      <g fontSize="11" className="font-mono" fill="#a3b0bd">
        <text x="120" y="14" textAnchor="middle">BRANCH</text>
        <text x="0" y="199">HISTORY</text>
        <text x="418" y="199" textAnchor="end">CLOSE</text>
      </g>
      <g strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
        <polyline points={points(history, 0, 120)} stroke="#adb9c4" />
        <g className="demo-paths">
          {paths.map((values, i) => (
            <path key={i} d={`M${points([0, ...values], 120, 369)}`} pathLength="1" stroke={colors[i]} />
          ))}
        </g>
      </g>
      <circle cx="120" cy="100" r="4" fill="white" />
      {paths.map((values, i) => (
        <g key={i} fill={colors[i]} transform={`translate(369 ${y(values[values.length - 1])})`}>
          <circle r="3.5" />
          <text x="12" y="4" className="font-mono" fontSize="12">{["A", "B", "C"][i]}</text>
        </g>
      ))}
    </svg>
  );
}

export default function MarketPreview({ markets, market, onSelect }: {
  markets: DemoMarket[];
  market: DemoMarket;
  onSelect: (market: DemoMarket) => void;
}) {
  return (
    <aside aria-label="Demo market preview" className="glass-card w-full max-w-[520px] min-w-0 mx-auto animate-fade-up-delay-3">
      <div className="flex justify-between px-5 py-4 border-b border-white/10 text-[0.68rem] max-[360px]:text-[0.58rem] uppercase tracking-widest font-mono">
        <span className="text-accent-green">Market preview</span>
        <span className="text-white/55">Illustrative paths</span>
      </div>
      <div className="px-4 sm:px-6 py-5">
        <div role="group" aria-label="Preview a scenario" className="flex gap-1 mb-5">
          {markets.map((item) => (
            <button key={item.id} type="button" onClick={() => onSelect(item)}
              aria-pressed={market.id === item.id}
              className="flex-1 min-h-10 font-mono text-xs cursor-pointer rounded-lg text-white/65 hover:text-white aria-pressed:bg-accent-green/10 aria-pressed:text-accent-green">
              {item.ticker}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 text-xl font-bold text-white">
              <svg aria-hidden="true" width="24" height="24"><use href={`/training/marks.svg#${market.id}`} /></svg>
              {market.name}
            </h2>
            <span className="text-xs font-mono text-white/60">Demo speed · 1s → {market.pace}</span>
          </div>
          <p className="mt-1 mb-4 text-sm text-white/65">{market.question}</p>
        </div>
        <Timeline key={market.id} market={market} />
      </div>
      <a href={`/play#${market.id}`} className="flex items-center justify-between px-5 sm:px-6 py-4 text-sm text-accent-green border-t border-white/10 hover:bg-accent-green/5">
        Trade the {market.name} scenario <ArrowUpRight size={16} aria-hidden="true" />
      </a>
    </aside>
  );
}
