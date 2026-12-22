import { ArrowUpRight } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

export default function DataLayerSection() {
  return (
    <section id="data" className="relative px-[5vw] py-[9vh] bg-white/[0.015]">
      <div className="mx-auto max-w-[1100px] grid lg:grid-cols-[1fr_420px] items-center gap-10">
        <Reveal>
          <SectionHeading
            align="left"
            label="04 / Intelligence · Research"
            title="Same rate cut."
            titleAccent="Different reactions."
            description="What changes when the Fed cuts rates by the same amount but gives different guidance? Rewynd Intelligence is our research effort to study questions like this across many simulated worlds."
            accentGradient="from-[#ff00ff] to-[#ff69b4]"
          />
          <p className="text-white/60 text-sm leading-relaxed max-w-[550px]">
            The goal is to connect headlines, trading decisions and price changes
            so researchers can study which reactions repeat and which depend on
            the circumstances.
          </p>
        </Reveal>
        <Reveal direction="right">
          <GlassCard hover={false} className="p-6 sm:p-8" accentColor="pink">
            <h3 className="font-mono uppercase tracking-widest text-xs text-white/65">
              SPX · Illustrative scenarios
            </h3>
            <div className="mt-5 text-xl font-semibold text-white">Fed cuts 25 basis points</div>
            <dl className="mt-5 border-l border-white/15 pl-6 space-y-6">
              <div>
                <dt className="text-accent-cyan font-mono text-xs uppercase">A / More cuts possible</dt>
                <dd className="text-white/75 mt-2 text-sm leading-relaxed">
                  Inflation eases. Chip stocks lead a broad rally into the close.
                </dd>
              </div>
              <div>
                <dt className="text-accent-pink font-mono text-xs uppercase">B / One-time cut</dt>
                <dd className="text-white/75 mt-2 text-sm leading-relaxed">
                  Traders unwind bets on further cuts. The early rally fades.
                </dd>
              </div>
            </dl>
            <a href="/play#spx" className="inline-block mt-7 text-sm font-semibold text-accent-green hover:underline">
              Trade the Fed decision <ArrowUpRight className="inline" size={16} aria-hidden="true" />
            </a>
          </GlassCard>
        </Reveal>
      </div>
    </section>
  );
}
