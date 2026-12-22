"use client";

import { useState } from "react";
import GradientButton from "@/components/ui/GradientButton";
import MarketPreview from "./MarketPreview";
import type { DemoMarket } from "@/lib/demoMarkets";

export default function HeroSection({ markets }: { markets: DemoMarket[] }) {
  const [market, setMarket] = useState(markets[0]);

  return (
    <section className="relative z-[1] flex min-h-[90svh] items-center justify-center px-[5vw] py-14">
      <div className="relative max-w-[1100px] w-full grid grid-cols-1 lg:grid-cols-[1.12fr_1fr] gap-12 items-center">
        <div className="text-center lg:text-left animate-fade-up">
          <span className="inline-block text-[0.7rem] font-semibold uppercase tracking-[0.23em] text-[#00ff88]/80 mb-6 font-mono">
            Synthetic world markets · Solana
          </span>
          <h1 className="text-[clamp(2.45rem,5vw,4.25rem)] max-[370px]:text-[10.5vw] font-extrabold text-white leading-[1.1] mb-7 tracking-[-0.035em]">
            Trade markets in{" "}
            <span className="text-gradient block">parallel worlds.</span>
          </h1>
          <p className="text-[clamp(1.05rem,1.35vw,1.12rem)] text-white/65 leading-[1.75] mb-9 max-w-[530px] mx-auto lg:mx-0">
            Trade the next Fed decision, a Bitcoin shock, or a water shortage
            on Mars. Enter one timeline, go long or short as news breaks,
            then see how the same market unfolded in 24 other worlds.
          </p>
          <div className="flex flex-wrap gap-4 justify-center lg:justify-start items-center animate-fade-up-delay-2">
            <GradientButton variant="primary" size="lg" href={`/play#${market.id}`} className="gap-2 max-sm:min-w-0 max-sm:px-5 max-[360px]:px-3">
              <svg aria-hidden="true" width="19" height="18" viewBox="0 0 19 18" fill="currentColor">
                <path d="M3 4h2v11H3zM9 2h2v9H9zM15 5h2v10h-2z" />
                <path d="M4 1v17M10 0v14M16 2v16" stroke="currentColor" />
              </svg>
              Trade demo
            </GradientButton>
            <GradientButton variant="secondary" size="lg" href="#waitlist" className="max-sm:min-w-0 max-sm:px-5 max-[360px]:px-3">
              Join Waitlist
            </GradientButton>
          </div>
          <p className="mt-5 text-xs text-white/60 font-mono animate-fade-up-delay-3">
            Virtual funds · No wallet required
          </p>
        </div>
        <MarketPreview markets={markets} market={market} onSelect={setMarket} />
      </div>
    </section>
  );
}
