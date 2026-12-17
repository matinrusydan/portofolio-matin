"use client";

import React, { useEffect, useRef } from "react";
import { ProjectCard } from "@/components/ui/project-card";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const SKEW_DEG = 6;
const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";

export interface ProjectItem {
  id: string;
  slug?: string;
  title: string;
  description: string;
  techStack: string[];
  imagePath?: string;
  projectLink?: string;
  demoUrl?: string;
  githubUrl?: string;
  category?: string;
}

export interface ProjectsSectionProps {
  projects: ProjectItem[];
}

export interface ProjectCardAnimationState {
  opacity: number;
  scale: number;
  interactive: boolean;
}

export function getProjectStackSpacing(viewportWidth: number): {
  distX: number;
  distY: number;
} {
  if (viewportWidth < 1280) {
    return { distX: 35, distY: 45 };
  }
  if (viewportWidth < 1536) {
    return { distX: 50, distY: 60 };
  }
  return { distX: 60, distY: 70 };
}

export function computeProjectsScrollProgress(
  rectTop: number,
  rectHeight: number,
  viewportHeight: number,
): number {
  if (viewportHeight <= 0) return 0;

  const totalScrollable = rectHeight - viewportHeight;
  if (totalScrollable <= 0) return 1;

  // Start revealing gently just before sticky locks at top=0,
  // and finish slightly early so the last card holds cleanly before unpinning.
  const leadIn = viewportHeight * 0.15;
  const holdOut = totalScrollable * 0.1;
  const effectiveTravel = Math.max(1, totalScrollable + leadIn - holdOut);
  return Math.max(0, Math.min(1, (leadIn - rectTop) / effectiveTravel));
}

export function computeProjectCardState(
  progress: number,
  index: number,
  totalCards: number,
): ProjectCardAnimationState {
  if (totalCards <= 0) {
    return { opacity: 1, scale: 1, interactive: true };
  }

  const windowSize = 1 / (totalCards * 0.72 + 0.28);
  const start =
    totalCards === 1 ? 0 : (index / (totalCards - 1)) * (1 - windowSize);
  const raw = Math.max(0, Math.min(1, (progress - start) / windowSize));
  const eased = 1 - Math.pow(1 - raw, 3); // power3.out

  return {
    opacity: eased,
    scale: 0.95 + 0.05 * eased,
    interactive: eased > 0.35,
  };
}

export const ProjectsSection = ({
  projects,
}: ProjectsSectionProps): React.JSX.Element => {
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    const cards = cardRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (cards.length === 0) return;

    const desktopMql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const reducedMotionMql = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );

    let isDesktop = desktopMql.matches;
    let isIntersecting = false;
    let rafId: number | null = null;
    let lastTimestamp = 0;
    let targetProgress = 0;
    let currentProgress = 0;
    let spacing = getProjectStackSpacing(window.innerWidth);
    const interactiveCache = cards.map(() => false);

    const clearMobileStyles = (): void => {
      cards.forEach((card, index) => {
        card.style.transform = "";
        card.style.opacity = "";
        card.style.zIndex = "";
        card.style.pointerEvents = "";
        card.style.willChange = "";
        interactiveCache[index] = true;
      });
    };

    const setWillChange = (active: boolean): void => {
      const value = active && isDesktop ? "transform, opacity" : "auto";
      for (let i = 0; i < cards.length; i += 1) {
        cards[i].style.willChange = value;
      }
    };

    const applyProgress = (progress: number): void => {
      const totalCards = cards.length;
      const { distX, distY } = spacing;

      for (let i = 0; i < totalCards; i += 1) {
        const card = cards[i];
        const state = computeProjectCardState(progress, i, totalCards);
        const x = -i * distX;
        const y = i * distY;
        const z = -i * distX * 1.5;

        card.style.transform = `translate3d(${x}px, ${y}px, ${z}px) translateY(-50%) skewY(${SKEW_DEG}deg) scale(${state.scale.toFixed(4)})`;
        card.style.opacity = state.opacity.toFixed(4);

        if (interactiveCache[i] !== state.interactive) {
          interactiveCache[i] = state.interactive;
          card.style.pointerEvents = state.interactive ? "auto" : "none";
        }
      }
    };

    const readTargetProgress = (): number => {
      const rect = sectionEl.getBoundingClientRect();
      return computeProjectsScrollProgress(
        rect.top,
        rect.height,
        window.innerHeight,
      );
    };

    const stopLoop = (): void => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number): void => {
      rafId = null;
      if (!isDesktop) return;

      const dt = lastTimestamp
        ? Math.min(0.05, (now - lastTimestamp) / 1000)
        : 0.016;
      lastTimestamp = now;

      if (reducedMotionMql.matches) {
        currentProgress = targetProgress;
      } else {
        // Frame-rate-independent exponential smoothing (~150ms settle, zero 1s scrub drag)
        const alpha = 1 - Math.exp(-16 * dt);
        currentProgress += (targetProgress - currentProgress) * alpha;
      }

      if (Math.abs(targetProgress - currentProgress) < 0.0005) {
        currentProgress = targetProgress;
        applyProgress(currentProgress);
        return;
      }

      applyProgress(currentProgress);
      rafId = requestAnimationFrame(tick);
    };

    const syncImmediately = (): void => {
      stopLoop();
      if (!isDesktop) {
        clearMobileStyles();
        return;
      }

      spacing = getProjectStackSpacing(window.innerWidth);
      for (let i = 0; i < cards.length; i += 1) {
        cards[i].style.zIndex = `${i + 1}`;
        cards[i].style.pointerEvents = "none";
        interactiveCache[i] = false;
      }

      targetProgress = readTargetProgress();
      currentProgress = targetProgress;
      setWillChange(isIntersecting);
      applyProgress(currentProgress);
    };

    const handleScroll = (): void => {
      if (!isDesktop || !isIntersecting) return;
      targetProgress = readTargetProgress();
      if (rafId === null) {
        lastTimestamp = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const handleResize = (): void => {
      isDesktop = desktopMql.matches;
      syncImmediately();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        isIntersecting = Boolean(entry?.isIntersecting);
        if (!isDesktop) return;

        setWillChange(isIntersecting);
        targetProgress = readTargetProgress();
        if (isIntersecting) {
          if (rafId === null) {
            lastTimestamp = performance.now();
            rafId = requestAnimationFrame(tick);
          }
        } else {
          // Snap cleanly to boundary (0 above, 1 below) when leaving viewport
          stopLoop();
          currentProgress = targetProgress;
          applyProgress(currentProgress);
        }
      },
      { rootMargin: "300px 0px" },
    );

    observer.observe(sectionEl);
    syncImmediately();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize, { passive: true });
    desktopMql.addEventListener("change", handleResize);

    return () => {
      stopLoop();
      observer.disconnect();
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      desktopMql.removeEventListener("change", handleResize);
      clearMobileStyles();
    };
  }, [projects]);

  const desktopScrollHeight = `${100 + Math.max(1, projects.length) * 65}vh`;

  return (
    <section
      id="projects"
      ref={sectionRef}
      className="portfolio-section relative bg-background overflow-x-clip w-full max-w-full pt-0 pb-8 lg:py-0"
      style={
        {
          "--projects-scroll-height": desktopScrollHeight,
        } as React.CSSProperties
      }
    >
      <div className="lg:min-h-[var(--projects-scroll-height)]">
        <div className="lg:sticky lg:top-0 lg:h-screen lg:flex lg:items-center lg:py-16">
          <div className="portfolio-container w-full">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
              {/* Kolom Teks */}
              <div className="flex-1 text-center lg:text-left max-w-2xl">
                <h2 className="text-2xl font-semibold md:text-4xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
                  Featured Projects
                </h2>
                <p className="text-muted-foreground leading-relaxed mb-6">
                  Explore my latest work and creative experiments. Each project
                  showcases different technologies and design approaches with
                  interactive animations.
                </p>
                <div className="flex justify-center lg:justify-start">
                  <Button asChild size="lg" className="rounded-md px-8">
                    <Link href="/projects" className="group">
                      View All Projects
                      <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* Kolom Media */}
              <div className="w-full flex-1 flex justify-center lg:justify-end max-w-lg mt-8 lg:mt-0">
                <div className="relative w-full lg:h-[60vh] h-auto">
                  <div className="relative w-full h-auto lg:h-full rounded-xl lg:perspective-[900px] flex flex-col gap-6 lg:block">
                    {projects.map((project, index) => (
                      <div
                        key={project.id}
                        ref={(el) => {
                          cardRefs.current[index] = el;
                        }}
                        className="lg:absolute lg:top-1/2 lg:right-0 lg:left-auto lg:opacity-0 rounded-xl border border-primary/20 bg-background shadow-lg [contain:layout_style]"
                        style={{
                          width: "100%",
                          maxWidth: "400px",
                          minHeight: "300px",
                          transformOrigin: "center center",
                        }}
                      >
                        <div className="p-6">
                          <ProjectCard
                            title={project.title}
                            description={project.description}
                            tech={project.techStack}
                            image={project.imagePath}
                            link={project.projectLink}
                            demoUrl={project.demoUrl}
                            githubUrl={project.githubUrl}
                            caseStudySlug={project.slug}
                            category={project.category}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

// Backwards-compatibility alias
export const ProjectShowcaseScroll = ProjectsSection;
