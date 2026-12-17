"use client";

import { LampContainer } from "@/components/ui/lamp";
import { Hero } from "@/components/hero";

type IntroSectionProps = {
  ownerName?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  description?: string;
  contactEnabled?: boolean;
  resumeAvailable?: boolean;
};

export function IntroSection({
  ownerName,
  headlineLine1,
  headlineLine2,
  description,
  contactEnabled,
  resumeAvailable,
}: IntroSectionProps) {
  return (
    <section
      id="intro"
      className="hero-section relative w-full max-w-full overflow-x-clip overflow-y-visible z-[2]"
    >
      <LampContainer>
        <Hero
          ownerName={ownerName}
          headlineLine1={headlineLine1}
          headlineLine2={headlineLine2}
          description={description}
          contactEnabled={contactEnabled}
          resumeAvailable={resumeAvailable}
        />
      </LampContainer>
    </section>
  );
}
