'use client';

import React, { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ProjectCard } from '@/components/ui/project-card';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

interface Project {
  id: string;
  title: string;
  description: string;
  techStack: string[];
  imagePath?: string;
  projectLink?: string;
}

interface ProjectsSectionProps {
  projects: Project[];
}

export const ProjectsSection: React.FC<ProjectsSectionProps> = ({
  projects,
}) => {
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const sectionRef = useRef<HTMLDivElement>(null);
  const animationStateRef = useRef({
    isInitialized: false,
  });

  useEffect(() => {
    if (!sectionRef.current || animationStateRef.current.isInitialized) return;

    const cards = cardRefs.current.filter(Boolean) as HTMLDivElement[];
    if (cards.length === 0) return;
    console.log('Initializing GSAP timeline for', cards.length, 'projects');

    const mm = gsap.matchMedia();

    // Desktop & Tablet (Large Screen): >= 1024px
    mm.add("(min-width: 1024px)", () => {
      const width = window.innerWidth;
      let cardDistance = 60;
      let verticalDistance = 70;

      // Adjust stack spacing dynamically based on viewport width
      if (width < 1280) {
        cardDistance = 35;
        verticalDistance = 45;
      } else if (width < 1536) {
        cardDistance = 50;
        verticalDistance = 60;
      }

      const skewAmount = 6;

      // Calculate initial positions for the cards in a stack
      const makeSlot = (i: number, distX: number, distY: number) => ({
        x: -i * distX,          // 🔁 ke kiri
        y: i * distY,           // tetap ke bawah
        z: -i * distX * 1.5,    // kedalaman tetap
      });

      const totalCards = cards.length;
      cards.forEach((card, index) => {
        const slot = makeSlot(index, cardDistance, verticalDistance);
        gsap.set(card, {
          x: slot.x,
          y: slot.y,
          z: slot.z,
          xPercent: 0,
          yPercent: -50,
          skewY: skewAmount,
          transformOrigin: 'center center',
          zIndex: index + 1,               // urut naik: card 1 < 2 < 3
          force3D: true,
          opacity: 0,
          scale: 0.95,
          pointerEvents: 'none',            // pointer events none di awal
        });
      });

      const pinDuration = totalCards * 1200;

      const masterTl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${pinDuration}`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
        },
      });

      const stagger = 1 / totalCards;
      cards.forEach((card, index) => {
        const startTime = index * stagger;
        masterTl.fromTo(
          card,
          { opacity: 0, scale: 0.95, pointerEvents: 'none' },
          { opacity: 1, scale: 1, pointerEvents: 'auto', ease: 'power3.out' },
          startTime
        );
      });
    });

    // Mobile & Small Tablet: < 1024px
    mm.add("(max-width: 1023px)", () => {
      // Clear GSAP properties to let normal Tailwind layout rules take over
      cards.forEach((card) => {
        gsap.set(card, {
          clearProps: "all"
        });
      });
    });

    animationStateRef.current.isInitialized = true;
    console.log('GSAP timeline initialized successfully');

    return () => {
      console.log('Reverting GSAP matchMedia');
      mm.revert();
      animationStateRef.current.isInitialized = false;
    };
  }, [projects]);

  return (
    <section
        id="projects"
        ref={sectionRef}
        className="portfolio-section portfolio-section--screen relative bg-background overflow-visible lg:overflow-hidden min-h-screen py-16 lg:py-0"
    >
        <div className="portfolio-container h-full">
            <div className="flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-16 h-full min-h-[80vh] lg:min-h-screen">
                {/* Kolom Teks */}
                <div className="flex-1 text-center lg:text-left max-w-2xl">
                    <h2 className="text-2xl font-semibold md:text-4xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
                        Featured Projects
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                        Explore my latest work and creative experiments. Each project showcases
                        different technologies and design approaches with interactive animations.
                    </p>
                    <div className="flex justify-center lg:justify-start">
                      <Link
                        href="/projects"
                        className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-primary/10 hover:bg-primary/20 border border-primary/20 hover:border-primary/40 text-primary transition-all duration-300 font-medium group text-sm"
                      >
                        View All Projects
                        <ArrowUpRight className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                      </Link>
                    </div>
                </div>

                {/* Kolom Media */}
                <div className="w-full flex-1 flex justify-center lg:justify-end max-w-lg mt-8 lg:mt-0">
                    <div className="relative w-full lg:h-[60vh] h-auto">
                        <div className="relative w-full h-auto lg:h-full rounded-xl lg:perspective-[900px] flex flex-col gap-6 lg:block">
                            {projects.map((project, index) => (
                                <div
                                    key={index}
                                    ref={(el) => { cardRefs.current[index] = el; }}
                                    className="lg:absolute lg:top-1/2 lg:right-0 lg:left-auto rounded-xl border border-primary/20 bg-background/90 backdrop-blur-md shadow-lg pointer-events-auto"
                                    style={{
                                        width: '100%',
                                        maxWidth: '400px',
                                        height: 'auto',
                                        minHeight: '300px',
                                        transformStyle: 'preserve-3d',
                                    }}
                                >
                                  <div className="p-6">
                                    <ProjectCard
                                      title={project.title}
                                      description={project.description}
                                      tech={project.techStack}
                                      image={project.imagePath}
                                      link={project.projectLink}
                                    />
                                  </div>
                                </div>
                            ))}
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
