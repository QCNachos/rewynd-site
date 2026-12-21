import { ArrowUpRight, Play } from "lucide-react";
import GradientButton from "@/components/ui/GradientButton";

export default function HeroSection() {
  return (
    <section className="relative flex min-h-[95vh] items-center justify-center px-[5vw] z-[1]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[700px] bg-[radial-gradient(ellipse,rgba(0,255,136,0.05)_0%,rgba(0,245,212,0.03)_30%,rgba(255,0,255,0.02)_60%,transparent_75%)] pointer-events-none" />

      <div className="relative max-w-[1100px] w-full grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12 items-center">
        <div className="text-center lg:text-left animate-fade-up">
          <span className="inline-block text-[0.7rem] font-semibold uppercase tracking-[0.25em] text-[#00ff88]/60 mb-6 font-mono">
            Synthetic markets protocol · Solana
          </span>

          <h1 className="text-[clamp(2.2rem,5.2vw,4.25rem)] font-extrabold text-white leading-[1.12] mb-8 tracking-[-0.02em] [text-shadow:0_0_80px_rgba(0,255,136,0.06)]">
            Trade synthetic markets{" "}
            <span className="bg-gradient-to-r from-[#00f5d4] to-[#00ff88] bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(0,245,212,0.25)]">
              from any era
            </span>
          </h1>

          <p className="text-[clamp(1.05rem,1.35vw,1.12rem)] text-white/50 leading-[1.85] mb-6 max-w-[640px] mx-auto lg:mx-0 font-light">
            Rewynd is an onchain synthetic markets protocol on Solana. Each
            market becomes a tradable token-like asset, shaped by historical
            structure, scenario inputs, live trader flow, and synthetic price
            formation.
          </p>

          <p className="text-sm text-white/40 font-medium tracking-wide mb-12 max-w-[640px] mx-auto lg:mx-0">
            Launch markets. Trade markets. Settle outcomes onchain.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center flex-wrap animate-fade-up-delay-2">
            <GradientButton variant="primary" size="lg" href="/play" className="gap-2">
              <Play aria-hidden="true" size={16} fill="currentColor" />
              Play demo
            </GradientButton>
            <GradientButton variant="secondary" size="lg" href="#waitlist">
              Join Waitlist
            </GradientButton>
            <a href="#contact" className="hidden sm:inline-flex px-2 py-3 text-sm text-white/65 hover:text-white">
              Contact
            </a>
          </div>

          <p className="mt-6 text-xs text-white/60 font-mono tracking-wide animate-fade-up-delay-3">
            Practice with virtual funds. No wallet required.
          </p>
        </div>

        <div className="hidden lg:block animate-fade-up-delay-3">
          <DemoMarkets />
        </div>
      </div>
    </section>
  );
}

const demoMarkets = [
  { id: "spx", name: "S&P 500 · Fed decision", duration: "90 min" },
  { id: "btc", name: "Bitcoin · Satoshi wallet", duration: "48 hours" },
  { id: "nvda", name: "NVIDIA · Earnings", duration: "5 days" },
  { id: "wti", name: "Crude oil · Hormuz", duration: "30 days" },
  { id: "mars", name: "Mars · Water supply", duration: "180 sols" },
];

function DemoMarkets() {
  return (
    <aside aria-label="Choose a demo market" className="glass-card overflow-hidden shadow-[0_0_80px_rgba(0,255,136,0.05)]">
      <h2 className="px-5 pt-5 text-xs font-mono uppercase tracking-[0.16em] text-accent-green">
        Choose a demo market
      </h2>
      <svg aria-hidden="true" viewBox="0 0 300 96" fill="none" strokeWidth="1.8" strokeLinejoin="round" className="mx-5 my-3">
        <path d="M0 16H300M0 48H300M0 80H300" stroke="white" strokeOpacity=".12" strokeDasharray="1 5" />
        <path d="M0 66L9 60 16 62 27 50 38 54 46 48 53 54 67 39 82 43 92 35 102 48 112 43 119 47" stroke="#c7d7de" />
        <g className="demo-paths">
          <path pathLength="1" d="M119 47L128 36 140 39 149 21 161 27 177 19 186 26 195 18 211 31 227 22 233 28 256 10 267 16 284 6 300 11" stroke="#00ff88" />
          <path pathLength="1" d="M119 47L132 53 148 44 163 54 178 40 187 47 207 39 221 53 232 48 247 62 263 50 272 54 287 45 300 47" stroke="#85dfff" />
          <path pathLength="1" d="M119 47L133 42 145 57 155 51 170 65 180 60 199 76 211 70 220 75 238 66 250 80 268 72 284 87 300 81" stroke="#c6a8ff" />
        </g>
        <circle cx="119" cy="47" r="3.5" fill="white" />
      </svg>
      {demoMarkets.map(({ id, name, duration }) => (
        <a key={id} href={`/play#${id}`} className="flex items-center gap-3 border-t border-white/10 px-5 py-4 text-sm text-white/85 hover:text-accent-green hover:bg-accent-green/5 focus-visible:outline-offset-[-3px]">
          {name}
          <span className="ml-auto font-mono text-xs text-white/60">{duration}</span>
          <ArrowUpRight size={15} aria-hidden="true" />
        </a>
      ))}
    </aside>
  );
}
