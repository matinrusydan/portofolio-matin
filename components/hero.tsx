"use client"

import { Button } from "@/components/ui/button"
import TextType from "@/components/TextType"
import { Download } from "lucide-react"

type HeroProps = {
  ownerName?: string
  headlineLine1?: string
  headlineLine2?: string
  description?: string
  contactEnabled?: boolean
  resumeAvailable?: boolean
}

export function Hero({
  ownerName = "Matin Rusydan",
  headlineLine1 = "Technology",
  headlineLine2 = "Enthusiast",
  description = "Bridging User Experience and Advanced Technologies",
  contactEnabled = true,
  resumeAvailable = false,
}: HeroProps) {
  const scrollToContact = () => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div
      className="relative flex flex-col items-center justify-center text-center px-6 md:px-8 overflow-visible bg-transparent z-10 w-full"
      aria-label="Intro"
    >
      {/* Headings */}
      <TextType
        as="h1"
        text={[`Hi, I am ${ownerName}`]}
        className="font-manrope text-4xl sm:text-5xl md:text-7xl font-normal tracking-[-0.02em] text-primary leading-tight text-center mb-4 h-[1.2em] md:h-auto"
        typingSpeed={75}
        deletingSpeed={50}
        pauseDuration={2000}
      />     
      <div className="relative mt-2 sm:mt-4 text-center flex flex-col items-center justify-center select-none leading-none w-full">
        <span className="block text-6xl sm:text-8xl md:text-[115px] font-extrabold text-black tracking-tighter leading-none z-0">
          {headlineLine1}
        </span>
        <span className="block -mt-6 sm:-mt-10 md:-mt-14 text-4xl sm:text-6xl md:text-[80px] font-bold text-white tracking-tight leading-none z-10 drop-shadow-[0_2px_10px_rgba(255,255,255,0.15)]">
          {headlineLine2}
        </span>
      </div>
      <p className="mt-6 max-w-[60ch] text-pretty text-base md:text-lg text-muted-foreground">
        {description}
      </p>

      {/* CTA */}
      {(contactEnabled || resumeAvailable) && (
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
          {resumeAvailable && (
            <Button asChild size="lg" variant="inverse" className="rounded-md px-10 md:px-12 md:py-5">
              <a href="/api/resume">
                <Download className="h-4 w-4" />
                Download CV
              </a>
            </Button>
          )}
          {contactEnabled && (
            <Button size="lg" className="rounded-md px-10 md:px-12 md:py-5" onClick={scrollToContact}>
              Let's Talk
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
