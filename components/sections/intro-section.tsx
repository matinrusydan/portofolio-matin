"use client"

import dynamic from "next/dynamic"
import { Hero } from "@/components/hero"
import { useRef, useEffect, useState } from "react"

const LightRays = dynamic(() => import("@/components/LightRays"), { ssr: false })

type IntroSectionProps = {
  ownerName?: string
  headlineLine1?: string
  headlineLine2?: string
  description?: string
  contactEnabled?: boolean
  resumeAvailable?: boolean
}

export function IntroSection({ ownerName, headlineLine1, headlineLine2, description, contactEnabled, resumeAvailable }: IntroSectionProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [height, setHeight] = useState<number | null>(null)

  // Sync LightRays height dynamically with Hero height
  useEffect(() => {
    const updateHeight = () => {
      if (sectionRef.current) {
        setHeight(sectionRef.current.offsetHeight)
      }
    }
    updateHeight()
    window.addEventListener("resize", updateHeight)
    return () => window.removeEventListener("resize", updateHeight)
  }, [])

  return (
    <section ref={sectionRef} id="intro" className="hero-section relative w-full overflow-visible z-[2]">
      {/* Light rays mengikuti tinggi hero */}
      {height && (
        <div className="absolute top-0 left-0 w-full z-[-1]" style={{ height: `${height + 400}px` }}>
          <LightRays
            raysOrigin="top-center"
            raysColor="#ffffff"
            rayLength={2.0}
            fadeDistance={1.05}
            lightSpread={1.65}
            intensity={1.7}
            followMouse={true}
            mouseInfluence={0.1}
          />
        </div>
      )}
      <Hero
        ownerName={ownerName}
        headlineLine1={headlineLine1}
        headlineLine2={headlineLine2}
        description={description}
        contactEnabled={contactEnabled}
        resumeAvailable={resumeAvailable}
      />
    </section>
  )
}
