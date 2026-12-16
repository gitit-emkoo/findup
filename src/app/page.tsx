import EligibilitySection from "@/components/EligibilitySection";
import FaqSection from "@/components/FaqSection";
import FinalCtaSection from "@/components/FinalCtaSection";
import HeroSection from "@/components/HeroSection";
import HowSection from "@/components/HowSection";
import PreviewSection from "@/components/PreviewSection";
import ValueSection from "@/components/ValueSection";
import ProgramsSection from "@/components/ProgramsSection";
import WhySection from "@/components/WhySection";

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <WhySection />
      <PreviewSection />
      <ValueSection />
      <HowSection />
      <ProgramsSection />
      <EligibilitySection />
      <FaqSection />
      <FinalCtaSection />
    </>
  );
}
