import SplashIntro from "@/components/home/SplashIntro";
import HeroSection from "@/components/home/HeroSection";
import HighlightsSection from "@/components/home/HighlightsSection";
import FeaturedProjectsCarousel from "@/components/home/FeaturedProjectsCarousel";
import { ToolsMarqueeSection, AboutTeaserSection } from "@/components/home/ToolsAndAboutTeaser";

export default function HomePage() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/assets/splash-moonlit-bay-mobile.webp"
        media="(orientation: portrait)"
        type="image/webp"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        href="/assets/splash-moonlit-bay.webp"
        media="(orientation: landscape)"
        type="image/webp"
        fetchPriority="high"
      />
      <main id="main-content">
        <SplashIntro />
        <HeroSection />
        <HighlightsSection />
        <FeaturedProjectsCarousel />
        <ToolsMarqueeSection />
        <AboutTeaserSection />
      </main>
    </>
  );
}

