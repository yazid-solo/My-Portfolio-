import HeroSection from "@/components/home/HeroSection";
import HighlightsSection from "@/components/home/HighlightsSection";
import FeaturedProjectsCarousel from "@/components/home/FeaturedProjectsCarousel";
import { ToolsMarqueeSection, AboutTeaserSection } from "@/components/home/ToolsAndAboutTeaser";

export default function HomePage() {
  return (
    <main id="main-content">
      <HeroSection />
      <HighlightsSection />
      <FeaturedProjectsCarousel />
      <ToolsMarqueeSection />
      <AboutTeaserSection />
    </main>
  );
}

