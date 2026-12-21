import Reveal from "@/components/ui/Reveal";

export default function WhyItMattersSection() {
  return (
    <section id="why" className="relative px-[5vw] py-16 border-y border-white/[0.06] bg-white/[0.015]">
      <Reveal className="max-w-[1100px] mx-auto grid md:grid-cols-2 gap-7 md:gap-16 items-center">
        <div>
          <span className="font-mono text-xs uppercase tracking-widest text-accent-cyan">
            Beyond the prediction
          </span>
          <h2 className="mt-4 text-3xl sm:text-4xl tracking-tight font-bold text-white">
            The Fed cuts rates. <span className="text-gradient">Now what?</span>
          </h2>
        </div>
        <p className="text-white/65 leading-relaxed">
          A prediction market prices the odds of a cut. On Rewynd, you trade
          what follows. Stocks might rally on cheaper credit, then reverse
          when the Fed chair warns about hiring. When would you exit?
        </p>
      </Reveal>
    </section>
  );
}
