import { Hero } from "@/components/Hero";
import { Domains } from "@/components/Domains";
import { VideoMarquee } from "@/components/VideoMarquee";
import { LatestEvents } from "@/components/LatestEvents";
import { ClosingCTA } from "@/components/ClosingCTA";
import { EventPopup } from "@/components/EventPopup";

export default function Home() {
  return (
    <main>
      <EventPopup />
      <Hero />
      <Domains />
      <VideoMarquee />
      {/* <LatestEvents /> */}
      <ClosingCTA />
    </main>
  );
}
