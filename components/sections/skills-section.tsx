"use client"

import React, { useEffect, useRef, useState } from "react"
import { GoogleGeminiEffect } from "@/components/ui/google-gemini-effect"

export const SkillsSection = () => {
  const containerRef = useRef<HTMLElement>(null)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    const handleScroll = () => {
      if (!containerRef.current) return
      const rect = containerRef.current.getBoundingClientRect()
      const windowHeight = window.innerHeight

      // Total height the sticky element moves through
      const totalScrollable = rect.height - windowHeight
      if (totalScrollable <= 0) return

      // Scrolled amount (when container top goes above viewport top)
      const scrolled = -rect.top
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable))

      setScrollProgress(progress)
    }

    window.addEventListener("scroll", handleScroll, { passive: true })
    window.addEventListener("resize", handleScroll, { passive: true })

    // Initial check
    handleScroll()

    return () => {
      window.removeEventListener("scroll", handleScroll)
      window.removeEventListener("resize", handleScroll)
    }
  }, [])

  const transformProgress = (
    progress: number,
    input: [number, number],
    output: [number, number]
  ) => {
    const [inMin, inMax] = input;
    const [outMin, outMax] = output;
    if (progress <= inMin) return outMin;
    if (progress >= inMax) return outMax;
    const ratio = (progress - inMin) / (inMax - inMin);
    return outMin + ratio * (outMax - outMin);
  };

  const pathLengthFirst = transformProgress(scrollProgress, [0, 0.9], [0.2, 1.0])
  const pathLengthSecond = transformProgress(scrollProgress, [0, 0.9], [0.15, 1.0])
  const pathLengthThird = transformProgress(scrollProgress, [0, 0.9], [0.1, 1.0])
  const pathLengthFourth = transformProgress(scrollProgress, [0, 0.9], [0.05, 1.0])
  const pathLengthFifth = transformProgress(scrollProgress, [0, 0.9], [0, 1.0])

  return (
    <section
      id="skills"
      ref={containerRef}
      className="portfolio-section h-[180vh] bg-background w-full relative overflow-x-clip overflow-y-visible"
    >
      <div className="portfolio-container h-full relative">
        <GoogleGeminiEffect
          title="My Tech Stack & Skills"
          description="A visual representation of the core technologies and modern developer tools that form the foundation of my engineering toolkit."
          pathLengths={[
            pathLengthFirst,
            pathLengthSecond,
            pathLengthThird,
            pathLengthFourth,
            pathLengthFifth,
          ]}
        />
      </div>
    </section>
  )
}

export default SkillsSection
