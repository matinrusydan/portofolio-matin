"use client";

import React, { useEffect, useRef } from "react";
import {
  GoogleGeminiEffect,
  type GoogleGeminiEffectHandle,
} from "@/components/ui/google-gemini-effect";

export const SkillsSection = (): React.JSX.Element => {
  const containerRef = useRef<HTMLElement>(null);
  const effectRef = useRef<GoogleGeminiEffectHandle>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let rafId: number | null = null;
    let isIntersecting = false;

    const updateProgress = (): void => {
      rafId = null;
      const el = containerRef.current;
      const effect = effectRef.current;
      if (!el || !effect) return;

      const rect = el.getBoundingClientRect();
      const totalScrollable = rect.height - window.innerHeight;
      if (totalScrollable <= 0) {
        effect.setProgress(1);
        return;
      }

      const progress = Math.max(0, Math.min(1, -rect.top / totalScrollable));
      effect.setProgress(progress);
    };

    const scheduleUpdate = (): void => {
      if (!isIntersecting || rafId !== null) return;
      rafId = requestAnimationFrame(updateProgress);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersecting = Boolean(entry?.isIntersecting);
        if (isIntersecting && rafId === null) {
          rafId = requestAnimationFrame(updateProgress);
        }
      },
      { rootMargin: "200px 0px" },
    );

    observer.observe(container);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    // Initial sync
    rafId = requestAnimationFrame(updateProgress);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <section
      id="skills"
      ref={containerRef}
      className="h-[75vh] md:h-[135vh] bg-background w-full max-w-full relative"
    >
      <div className="portfolio-container h-full relative">
        <GoogleGeminiEffect
          ref={effectRef}
          title="My Tech Stack & Skills"
          description="A visual representation of the core technologies and modern developer tools that form the foundation of my engineering toolkit."
        />
      </div>
    </section>
  );
};

export default SkillsSection;
