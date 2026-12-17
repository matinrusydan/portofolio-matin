"use client";

import React, { useEffect, useRef } from "react";
import {
  GoogleGeminiEffect,
  type GoogleGeminiEffectHandle,
} from "@/components/ui/google-gemini-effect";

export function computeSkillsScrollProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  if (viewportHeight <= 0) return 0;

  const totalScrollable = rectHeight - viewportHeight;
  if (totalScrollable > 0) {
    return Math.max(0, Math.min(1, -rectTop / totalScrollable));
  }

  // Mobile / compact section (height <= viewportHeight):
  // Animate continuously as the section scrolls from entering the lower viewport
  // up to its resting position below the fixed navbar.
  const startTop = viewportHeight * 0.72;
  const endTop = viewportHeight * 0.12;
  const travel = Math.max(1, startTop - endTop);
  return Math.max(0, Math.min(1, (startTop - rectTop) / travel));
}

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
      const progress = computeSkillsScrollProgress(
        rect.top,
        rect.height,
        window.innerHeight,
      );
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
        if (rafId === null) {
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
