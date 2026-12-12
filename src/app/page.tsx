"use client";

import { useState } from "react";
import Footer from "@/components/Footer";
import HeroSection from "@/components/landing/HeroSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import CTASection from "@/components/landing/CTASection";
import { getMessageType } from "@/lib/messageTypes";

export default function Home() {
  const [selected, setSelected] = useState(getMessageType());
  return (
    <>
      <main className="home">
        <HeroSection onSelect={setSelected} />
        <FeaturesSection selected={selected} onSelect={setSelected} />
        <HowItWorksSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
