import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { Database, SlidersHorizontal, ArrowRightLeft } from "lucide-react";

export default function WhatIsRewyndSection() {
  return (
    <section id="protocol" className="px-[5vw] py-[10vh] z-[1] relative">
      <div id="how" className="max-w-[1100px] mx-auto">
        <Reveal>
          <SectionHeading
            label="02 / Technology"
            title="How one market becomes"
            titleAccent="many worlds"
            description="The demo starts 25 versions of a market at the same price. You trade one version as news arrives. At the close, you can compare every path."
          />
        </Reveal>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Reveal delay={100}>
            <GlassCard
              accentColor="green"
              variant="featured"
              className="p-10 h-full"
            >
              <div className="w-12 h-12 rounded-xl bg-[#00ff88]/[0.08] border border-[#00ff88]/10 flex items-center justify-center mb-6 text-[#00ff88]">
                <Database className="w-5 h-5" />
              </div>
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
                <div className="flex items-start gap-5">
                  <div className="w-11 h-11 rounded-xl bg-[#00f5d4]/[0.08] border border-[#00f5d4]/10 flex items-center justify-center shrink-0 text-[#00f5d4]">
                    <SlidersHorizontal className="w-5 h-5" />
                  </div>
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
                <div className="flex items-start gap-5">
                  <div className="w-11 h-11 rounded-xl bg-[#ff69b4]/[0.08] border border-[#ff69b4]/10 flex items-center justify-center shrink-0 text-[#ff69b4]">
                    <ArrowRightLeft className="w-5 h-5" />
                  </div>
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
