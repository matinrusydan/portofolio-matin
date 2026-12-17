"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import TextType from "@/components/TextType";
import { ArrowUpRight, Download } from "lucide-react";

type HeroProps = {
  ownerName?: string;
  headlineLine1?: string;
  headlineLine2?: string;
  description?: string;
  contactEnabled?: boolean;
  resumeAvailable?: boolean;
};

export function Hero({
  ownerName = "Matin Rusydan",
  headlineLine1 = "Technology",
  headlineLine2 = "Enthusiast",
  description = "Bridging User Experience and Advanced Technologies",
  contactEnabled = true,
  resumeAvailable = false,
}: HeroProps) {
  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div
      className="relative flex flex-col items-center justify-center text-center px-6 md:px-8 overflow-visible bg-transparent z-10 w-full"
      aria-label="Intro"
    >
      {/* Headings */}
      <TextType
        as="h1"
        text={[`Hi, I am ${ownerName}`]}
        className="font-manrope text-3xl sm:text-5xl md:text-7xl font-normal tracking-[-0.02em] text-primary leading-tight text-center mb-4 min-h-[1.2em] md:min-h-0"
        typingSpeed={75}
        deletingSpeed={50}
        pauseDuration={2000}
      />
      <div className="relative mt-2 sm:mt-4 text-center flex flex-col items-center justify-center select-none leading-none w-full max-w-full overflow-hidden">
        <span className="block text-4xl xs:text-5xl sm:text-8xl md:text-[115px] font-extrabold text-black tracking-tighter leading-none z-0 break-words max-w-full">
          {headlineLine1}
        </span>
        <span className="block -mt-3 sm:-mt-10 md:-mt-14 text-3xl sm:text-6xl md:text-[80px] font-bold text-white tracking-tight leading-none z-10 drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)] break-words max-w-full">
          {headlineLine2}
        </span>
      </div>
      <p className="mt-6 max-w-[60ch] text-pretty text-base md:text-lg text-muted-foreground">
        {description}
      </p>

      {/* CTA */}
      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
        <Button asChild size="lg" className="rounded-md px-8 md:px-10 md:py-5">
          <Link href="/projects" className="group">
            Explore Case Studies
            <ArrowUpRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </Button>
        {resumeAvailable && (
          <Button
            asChild
            size="lg"
            variant="inverse"
            className="rounded-md px-8 md:px-10 md:py-5"
          >
            <a href="/api/resume">
              <Download className="h-4 w-4" />
              Download CV
            </a>
          </Button>
        )}
        {contactEnabled && (
          <Button
            type="button"
            size="lg"
            variant="outline"
            className="rounded-md border-primary/30 bg-background/60 px-8 text-foreground backdrop-blur-sm hover:border-primary/60 dark:bg-background/60 dark:hover:border-primary/60 dark:hover:bg-primary/15 dark:hover:text-foreground md:px-10 md:py-5"
            onClick={scrollToContact}
          >
            Let&apos;s Talk
          </Button>
        )}
      </div>
    </div>
  );
}
