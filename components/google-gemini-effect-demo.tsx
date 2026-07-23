"use client";
import React, { useEffect, useRef, useState } from "react";
import { GoogleGeminiEffect } from "@/components/ui/google-gemini-effect";

export default function GoogleGeminiEffectDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      const windowHeight = window.innerHeight;

      // Total height the sticky element moves through
      const totalScrollable = rect.height - windowHeight;
      if (totalScrollable <= 0) return;

      // Scrolled amount (when container top goes above viewport top)
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / totalScrollable));

      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleScroll, { passive: true });

    // Initial check
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleScroll);
    };
  }, []);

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

  const pathLengthFirst = transformProgress(scrollProgress, [0, 0.65], [0.2, 1.2]);
  const pathLengthSecond = transformProgress(scrollProgress, [0, 0.65], [0.15, 1.2]);
  const pathLengthThird = transformProgress(scrollProgress, [0, 0.65], [0.1, 1.2]);
  const pathLengthFourth = transformProgress(scrollProgress, [0, 0.65], [0.05, 1.2]);
  const pathLengthFifth = transformProgress(scrollProgress, [0, 0.65], [0, 1.2]);

  return (
    <div
      className="h-[125vh] bg-black w-full dark:border dark:border-white/[0.1] rounded-md relative pt-40 overflow-clip"
      ref={ref}
    >
      <GoogleGeminiEffect
        pathLengths={[
          pathLengthFirst,
          pathLengthSecond,
          pathLengthThird,
          pathLengthFourth,
          pathLengthFifth,
        ]}
      />
    </div>
  );
}
