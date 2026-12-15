import { ShantiAppHero } from "./app-guide/app-hero";
import { GiftCardHero } from "./gift-cards/gift-card-hero";
import { HeroSectionVideo } from "@/components/hero-section-video";
import { StudiosSection } from "@/components/studios-section";
import { TeachersSection } from "@/components/teachers-section";
import { IntroPassSection } from "@/components/intro-pass-section";
import { HomepageRetreatsSection } from "@/components/homepage-retreats-section";
import { CommunityVideoSection } from "@/components/community-video-section";
import { JoinCommunityCTA } from "@/components/join-community-cta";
import { isShantiAppPublished } from "@/lib/shanti-app-release";

export const dynamic = "force-dynamic";

export default function Home() {
  return (
    <>
      <HeroSectionVideo />
      <GiftCardHero onHomepage />
      <StudiosSection />
      <IntroPassSection />
      {isShantiAppPublished("homepage") && <ShantiAppHero onHomepage />}
      <HomepageRetreatsSection />
      <CommunityVideoSection />
      <TeachersSection />
      <JoinCommunityCTA />
    </>
  );
}
