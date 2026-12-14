import { MotionConfig } from 'motion/react';
import { SiteChrome } from './components/SiteChrome';
import { HeroSection } from './components/HeroSection';
import { DivesSection } from './components/DivesSection';
import { CreaturesSection } from './components/CreaturesSection';
import { ResearchSection } from './components/ResearchSection';
import {
  AboutFooterSection,
  CrewSection,
} from './components/CrewAndAboutSection';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="site-root">
        <SiteChrome />
        <main>
          <HeroSection />
          <DivesSection />
          <CreaturesSection />
          <ResearchSection />
          <CrewSection />
          <AboutFooterSection />
        </main>
      </div>
    </MotionConfig>
  );
}
