import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import MarketDiagram from "@/components/ui/MarketDiagram";

export default function WhatIsRewyndSection() {
  return (
    <section id="protocol" className="px-[5vw] py-[10vh] z-[1] relative">
      <div id="how" className="max-w-[1100px] mx-auto">
        <Reveal>
          <SectionHeading
            label="02 / Technology"
            title="How one market becomes"
            titleAccent="many worlds"
            description="All 25 worlds share a price history. By the time you enter, their prices have begun to diverge. Trade one world, then compare all 25 at the close."
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Reveal delay={100}>
            <GlassCard
              accentColor="green"
              variant="featured"
              className="p-10 h-full"
            >
              <MarketDiagram kind="origin" className="w-20 mb-5 text-accent-green" />
              <h3 className="text-white font-bold text-xl mb-3 tracking-tight">
                A shared starting point
              </h3>
              <p className="text-white/65 text-sm leading-[1.8]">
                A market can start with a historical pattern or an imagined
                economy. In the Mars demo, one mine supplies half the
                settlement’s water. Every timeline begins when the mine
                goes silent.
              </p>
              <p className="mt-6 pt-5 border-t border-white/10 text-sm text-white/65 leading-relaxed">
                <span className="font-semibold text-white">Exchange in development.</span>{" "}
                We’re building a decentralized exchange where orders can
                move prices and real funds settle on Solana. The browser demo
                uses scripted events, simulated fills and virtual funds.
              </p>
            </GlassCard>
          </Reveal>

          <div className="grid grid-rows-2 gap-6">
            <Reveal delay={200}>
              <GlassCard accentColor="cyan" className="p-8 h-full">
                <div className="flex max-sm:flex-col items-start gap-5">
                  <MarketDiagram kind="news" className="shrink-0 w-14 text-accent-cyan" />
                  <div>
                    <h3 className="text-white font-bold text-base mb-2 tracking-tight">
                      News changes the path
                    </h3>
                    <p className="text-white/65 text-sm leading-[1.7]">
                      The Fed announces rates at a known time. A wallet
                      transfer can surprise you. The demo varies the timing
                      of unscheduled news and the price reaction.
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Reveal>

            <Reveal delay={300}>
              <GlassCard accentColor="pink" className="p-8 h-full">
                <div className="flex max-sm:flex-col items-start gap-5">
                  <MarketDiagram kind="position" className="shrink-0 w-14 text-accent-pink" />
                  <div>
                    <h3 className="text-white font-bold text-base mb-2 tracking-tight">
                      Positions and settlement
                    </h3>
                    <p className="text-white/65 text-sm leading-[1.7]">
                      Open, close or reverse a position. The demo closes
                      any remaining trade at the final quote and shows your
                      simulated profit or loss.
                    </p>
                  </div>
                </div>
              </GlassCard>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
