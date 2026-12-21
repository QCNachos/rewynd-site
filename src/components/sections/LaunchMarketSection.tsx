import GlassCard from "@/components/ui/GlassCard";
import SectionHeading from "@/components/ui/SectionHeading";
import Reveal from "@/components/ui/Reveal";
import { Layers, Clock, SlidersHorizontal, Rocket, ArrowUpRight } from "lucide-react";

const steps = [
  {
    icon: Layers,
    title: "Define the market",
    body: "Choose a familiar asset like oil or define a new one, like water by the tonne on Mars.",
    color: "#00ff88",
  },
  {
    icon: Clock,
    title: "Choose a time window",
    body: "Set how much time passes in the world and how quickly it passes for traders.",
    color: "#00f5d4",
  },
  {
    icon: SlidersHorizontal,
    title: "Choose scenario rules",
    body: "Decide which events are scheduled and which can arrive without warning.",
    color: "#ff69b4",
  },
  {
    icon: Rocket,
    title: "Set the starting liquidity",
    body: "Choose how much capital to commit. Creators could earn a share of trading fees and risk losing capital.",
    color: "#ff00ff",
  },
];

export default function LaunchMarketSection() {
  return (
    <section id="launch" className="px-[5vw] py-[10vh] z-[1] relative">
      <div className="absolute top-1/2 left-0 -translate-y-1/2 w-[420px] max-w-full h-[420px] bg-[radial-gradient(ellipse,rgba(0,255,136,0.04)_0%,transparent_70%)] pointer-events-none" />

      <div className="max-w-[1100px] mx-auto relative">
        <Reveal>
          <SectionHeading
            align="left"
            label="03 / Creators · Planned"
            title="What market would"
            titleAccent="you create?"
            description="We’re designing tools for creators to publish their own markets. Here are the decisions that would shape a launch."
          />
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {steps.map((step, i) => (
            <Reveal key={step.title} delay={100 + i * 70}>
              <GlassCard accentColor="green" variant="quiet" className="p-7 h-full">
                <div
                  className="w-10 h-10 rounded-lg border flex items-center justify-center mb-4"
                  style={{
                    backgroundColor: `${step.color}14`,
                    borderColor: `${step.color}26`,
                    color: step.color,
                  }}
                >
                  <step.icon className="w-4 h-4" />
                </div>
                <h3 className="text-white font-semibold text-sm mb-2">{step.title}</h3>
                <p className="text-white/65 text-sm leading-[1.7]">{step.body}</p>
              </GlassCard>
            </Reveal>
          ))}
        </div>

        <Reveal delay={400}>
          <p className="mt-8 text-xs text-white/30 font-mono tracking-wide">
            <a className="text-accent-green hover:underline" href="#waitlist">Join the waitlist as a market creator <ArrowUpRight className="inline" size={14} aria-hidden="true" /></a>
          </p>
        </Reveal>
      </div>
    </section>
  );
}
