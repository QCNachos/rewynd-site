import { demoMarkets } from "@/lib/demoMarkets";
import HeroSection from "@/components/sections/HeroSection";
import WhyItMattersSection from "@/components/sections/WhyItMattersSection";
import MarketsSection from "@/components/sections/MarketsSection";
import WhatIsRewyndSection from "@/components/sections/WhatIsRewyndSection";
import LaunchMarketSection from "@/components/sections/LaunchMarketSection";
import DataLayerSection from "@/components/sections/DataLayerSection";
import WaitlistSection from "@/components/sections/WaitlistSection";
import ContactSection from "@/components/sections/ContactSection";

export default function Home() {
  return (
    <div className="relative min-h-screen">
      <HeroSection markets={demoMarkets} />
      <WhyItMattersSection />
      <MarketsSection />
      <div className="bg-white/[0.015]">
        <WhatIsRewyndSection />
      </div>
      <LaunchMarketSection />
      <DataLayerSection />
      <WaitlistSection />
      <div className="bg-white/[0.015]">
        <ContactSection />
      </div>
    </div>
  );
}
