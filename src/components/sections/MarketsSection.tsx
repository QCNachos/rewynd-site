import { ArrowUpRight } from "lucide-react";
import { demoMarkets } from "@/lib/demoMarkets";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";

export default function MarketsSection() {
  return (
    <section id="markets" className="px-[5vw] py-[9vh] relative">
      <div className="max-w-[1100px] mx-auto">
        <Reveal>
          <SectionHeading
            label="01 / Markets"
            title="Five markets."
            titleAccent="Five different clocks."
            description="Choose a scenario and trade with virtual funds. Each round takes under a minute, even when the story spans months."
          />
        </Reveal>
        <Reveal>
          <div className="glass-card divide-y divide-white/10">
            {demoMarkets.map(({ id, ticker, duration, question }) => (
              <a key={id} href={`/play#${id}`}
                className="grid grid-cols-[1fr_auto_auto] md:grid-cols-[6rem_1fr_auto_auto] gap-x-4 gap-y-2 items-center px-5 sm:px-8 py-5 group hover:bg-accent-green/[0.035]">
                <span className="font-mono text-accent-green text-sm uppercase">{ticker}</span>
                <span className="col-span-full row-start-2 md:row-start-auto md:col-span-1 text-white/80 group-hover:text-white">
                  {question}
                </span>
                <span className="font-mono text-white/60 text-xs">{duration}</span>
                <ArrowUpRight aria-hidden="true" size={17} className="text-white/50 group-hover:text-accent-green" />
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
