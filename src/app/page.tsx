import SplashIntro from "@/components/home/SplashIntro";
import HeroSection from "@/components/home/HeroSection";
import HighlightsSection from "@/components/home/HighlightsSection";
import FeaturedProjectsCarousel from "@/components/home/FeaturedProjectsCarousel";
import CaseStudyHorizontalReel from "@/components/home/CaseStudyHorizontalReel";
import { ToolsMarqueeSection, AboutTeaserSection } from "@/components/home/ToolsAndAboutTeaser";

export default function HomePage() {
  return (
    <main id="main-content">
      <SplashIntro />
      <HeroSection />
      <HighlightsSection />
      <FeaturedProjectsCarousel />
      <CaseStudyHorizontalReel />
      <ToolsMarqueeSection />
      <AboutTeaserSection />
    </main>
  );
}

