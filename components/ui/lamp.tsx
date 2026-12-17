"use client";
import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

export const LampContainer = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: false, amount: 0.2 }}
      className={cn(
        "relative flex flex-col items-center justify-center overflow-x-clip overflow-y-visible w-full rounded-md z-0 min-h-[50vh] md:min-h-[85vh] md:pt-36",
        className,
      )}
    >
      <div className="relative flex w-full scale-y-125 items-center justify-center isolate z-0 h-[250px] md:flex-1">
        {/* Left conic gradient ray */}
        <motion.div
          variants={{
            hidden: { opacity: 0.5, width: "12rem" },
            visible: { opacity: 1, width: "42rem" },
          }}
          transition={{
            delay: 0.2,
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-auto right-1/2 h-56 overflow-visible bg-conic/[from_70deg_at_center_top] from-white/80 via-transparent to-transparent max-w-[46vw] sm:max-w-none"
        >
          <div className="absolute w-[100%] left-0 bg-background h-40 bottom-0 z-20 [mask-image:linear-gradient(to_top,white,transparent)]" />
          <div className="absolute w-40 h-[100%] left-0 bg-background bottom-0 z-20 [mask-image:linear-gradient(to_right,white,transparent)]" />
        </motion.div>

        {/* Right conic gradient ray */}
        <motion.div
          variants={{
            hidden: { opacity: 0.5, width: "12rem" },
            visible: { opacity: 1, width: "42rem" },
          }}
          transition={{
            delay: 0.2,
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-auto left-1/2 h-56 bg-conic/[from_290deg_at_center_top] from-transparent via-transparent to-white/80 max-w-[46vw] sm:max-w-none"
        >
          <div className="absolute w-40 h-[100%] right-0 bg-background bottom-0 z-20 [mask-image:linear-gradient(to_left,white,transparent)]" />
          <div className="absolute w-[100%] right-0 bg-background h-40 bottom-0 z-20 [mask-image:linear-gradient(to_top,white,transparent)]" />
        </motion.div>

        {/* Background blur layer */}
        <div className="absolute top-1/2 h-48 w-full translate-y-12 scale-x-150 bg-background blur-2xl"></div>

        {/* Frosted glass layer */}
        <div className="absolute top-1/2 z-50 h-48 w-full bg-transparent opacity-10 backdrop-blur-md"></div>

        {/* Large soft glow */}
        <div className="absolute inset-auto z-50 h-36 w-[min(44rem,90vw)] -translate-y-1/2 rounded-full bg-white/50 blur-3xl"></div>

        {/* Animated medium glow */}
        <motion.div
          variants={{
            hidden: { width: "8rem" },
            visible: { width: "22rem" },
          }}
          transition={{
            delay: 0.2,
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-auto z-30 h-36 -translate-y-[6rem] rounded-full bg-white/60 blur-2xl max-w-[50vw] sm:max-w-none"
        ></motion.div>

        {/* Animated bright line (the "lamp edge") */}
        <motion.div
          variants={{
            hidden: { width: "12rem" },
            visible: { width: "42rem" },
          }}
          transition={{
            delay: 0.2,
            duration: 1.2,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="absolute inset-auto z-50 h-0.5 -translate-y-[7rem] bg-white shadow-[0_0_20px_5px_rgba(255,255,255,0.7)] max-w-[92vw] sm:max-w-none"
        ></motion.div>

        {/* Top mask to hide upper parts of the cone */}
        <div className="absolute inset-auto z-40 h-44 w-full -translate-y-[12.5rem] bg-background"></div>
      </div>

      {/* Content area */}
      <div className="relative z-50 flex -translate-y-44 sm:-translate-y-28 md:-translate-y-36 flex-col items-center px-4 sm:px-6 w-full max-w-full text-center">
        {children}
      </div>
    </motion.div>
  );
};
