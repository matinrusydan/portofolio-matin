"use client";

import React, { useEffect, useImperativeHandle, useRef } from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import {
  SiFigma,
  SiJavascript,
  SiLaravel,
  SiNextdotjs,
  SiNodedotjs,
  SiPrisma,
  SiPython,
  SiReact,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

export interface GoogleGeminiEffectHandle {
  setProgress: (progress: number) => void;
}

const PATH_DEFINITIONS = [
  {
    d: "M0 663C145.5 663 191 666.265 269 647C326.5 630 339.5 621 397.5 566C439 531.5 455 529.5 490 523C509.664 519.348 521 503.736 538 504.236C553.591 504.236 562.429 514.739 584.66 522.749C592.042 525.408 600.2 526.237 607.356 523.019C624.755 515.195 641.446 496.324 657 496.735C673.408 496.735 693.545 519.572 712.903 526.769C718.727 528.934 725.184 528.395 730.902 525.965C751.726 517.115 764.085 497.106 782 496.735C794.831 496.47 804.103 508.859 822.469 518.515C835.13 525.171 850.214 526.815 862.827 520.069C875.952 513.049 889.748 502.706 903.5 503.736C922.677 505.171 935.293 510.562 945.817 515.673C954.234 519.76 963.095 522.792 972.199 524.954C996.012 530.611 1007.42 534.118 1034 549C1077.5 573.359 1082.5 594.5 1140 629C1206 670 1328.5 662.5 1440 662.5",
    gradientId: "gemini-grad-0",
    initialLength: 0.2,
  },
  {
    d: "M0 587.5C147 587.5 277 587.5 310 573.5C348 563 392.5 543.5 408 535C434 523.5 426 526.235 479 515.235C494 512.729 523 510.435 534.5 512.735C554.5 516.735 555.5 523.235 576 523.735C592 523.735 616 496.735 633 497.235C648.671 497.235 661.31 515.052 684.774 524.942C692.004 527.989 700.2 528.738 707.349 525.505C724.886 517.575 741.932 498.33 757.5 498.742C773.864 498.742 791.711 520.623 810.403 527.654C816.218 529.841 822.661 529.246 828.451 526.991C849.246 518.893 861.599 502.112 879.5 501.742C886.47 501.597 896.865 506.047 907.429 510.911C930.879 521.707 957.139 519.639 982.951 520.063C1020.91 520.686 1037.5 530.797 1056.5 537C1102.24 556.627 1116.5 570.704 1180.5 579.235C1257.5 589.5 1279 587 1440 588",
    gradientId: "gemini-grad-1",
    initialLength: 0.15,
  },
  {
    d: "M0 514C147.5 514.333 294.5 513.735 380.5 513.735C405.976 514.94 422.849 515.228 436.37 515.123C477.503 514.803 518.631 506.605 559.508 511.197C564.04 511.706 569.162 512.524 575 513.735C588 516.433 616 521.702 627.5 519.402C647.5 515.402 659 499.235 680.5 499.235C700.5 499.235 725 529.235 742 528.735C757.654 528.735 768.77 510.583 791.793 500.59C798.991 497.465 807.16 496.777 814.423 499.745C832.335 507.064 850.418 524.648 866 524.235C882.791 524.235 902.316 509.786 921.814 505.392C926.856 504.255 932.097 504.674 937.176 505.631C966.993 511.248 970.679 514.346 989.5 514.735C1006.3 515.083 1036.5 513.235 1055.5 513.235C1114.5 513.235 1090.5 513.235 1124 513.235C1177.5 513.235 1178.99 514.402 1241 514.402C1317.5 514.402 1274.5 512.568 1440 513.235",
    gradientId: "gemini-grad-2",
    initialLength: 0.1,
  },
  {
    d: "M0 438.5C150.5 438.5 261 438.318 323.5 456.5C351 464.5 387.517 484.001 423.5 494.5C447.371 501.465 472 503.735 487 507.735C503.786 512.212 504.5 516.808 523 518.735C547 521.235 564.814 501.235 584.5 501.235C604.5 501.235 626 529.069 643 528.569C658.676 528.569 672.076 511.63 695.751 501.972C703.017 499.008 711.231 498.208 718.298 501.617C735.448 509.889 751.454 529.98 767 529.569C783.364 529.569 801.211 507.687 819.903 500.657C825.718 498.469 832.141 499.104 837.992 501.194C859.178 508.764 873.089 523.365 891 523.735C907.8 524.083 923 504.235 963 506.735C1034.5 506.735 1047.5 492.68 1071 481.5C1122.5 457 1142.23 452.871 1185 446.5C1255.5 436 1294 439 1439.5 439",
    gradientId: "gemini-grad-3",
    initialLength: 0.05,
  },
  {
    d: "M0.5 364C145.288 362.349 195 361.5 265.5 378C322 391.223 399.182 457.5 411 467.5C424.176 478.649 456.916 491.677 496.259 502.699C498.746 503.396 501.16 504.304 503.511 505.374C517.104 511.558 541.149 520.911 551.5 521.236C571.5 521.236 590 498.736 611.5 498.736C631.5 498.736 652.5 529.236 669.5 528.736C685.171 528.736 697.81 510.924 721.274 501.036C728.505 497.988 736.716 497.231 743.812 500.579C761.362 508.857 778.421 529.148 794 528.736C810.375 528.736 829.35 508.68 848.364 502.179C854.243 500.169 860.624 500.802 866.535 502.718C886.961 509.338 898.141 519.866 916 520.236C932.8 520.583 934.5 510.236 967.5 501.736C1011.5 491 1007.5 493.5 1029.5 480C1069.5 453.5 1072 440.442 1128.5 403.5C1180.5 369.5 1275 360.374 1439 364",
    gradientId: "gemini-grad-4",
    initialLength: 0,
  },
] as const;

const LEFT_ICONS = [
  { pathIndex: 4, y: 364, Icon: SiTailwindcss, label: "Tailwind CSS" },
  { pathIndex: 3, y: 438.5, Icon: SiJavascript, label: "JavaScript" },
  { pathIndex: 2, y: 514, Icon: SiPython, label: "Python" },
  { pathIndex: 1, y: 587.5, Icon: SiFigma, label: "Figma" },
  { pathIndex: 0, y: 663, Icon: SiReact, label: "React" },
] as const;

const RIGHT_ICONS = [
  { pathIndex: 4, y: 364, Icon: SiPrisma, label: "Prisma" },
  { pathIndex: 3, y: 439, Icon: SiNodedotjs, label: "Node.js" },
  { pathIndex: 2, y: 513, Icon: SiTypescript, label: "TypeScript" },
  { pathIndex: 1, y: 588, Icon: SiNextdotjs, label: "Next.js" },
  { pathIndex: 0, y: 662.5, Icon: SiLaravel, label: "Laravel" },
] as const;

function mapProgress(progress: number, outMin: number, outMax = 1): number {
  if (progress <= 0) return outMin;
  if (progress >= 0.95) return outMax;
  return outMin + (progress / 0.95) * (outMax - outMin);
}

export interface GoogleGeminiEffectProps {
  ref?: React.Ref<GoogleGeminiEffectHandle>;
  title?: string;
  description?: string;
  className?: string;
}

export function GoogleGeminiEffect({
  ref,
  title,
  description,
  className,
}: GoogleGeminiEffectProps): React.JSX.Element {
  const pathRefs = useRef<Array<SVGPathElement | null>>([]);
  const totalLengthsRef = useRef<number[]>([]);
  const leftIconRefs = useRef<Array<HTMLDivElement | null>>([]);
  const rightIconRefs = useRef<Array<HTMLDivElement | null>>([]);

  const applyProgress = (progress: number): void => {
    for (let i = 0; i < PATH_DEFINITIONS.length; i += 1) {
      const pathEl = pathRefs.current[i];
      if (!pathEl) continue;

      let len = totalLengthsRef.current[i];
      if (!len) {
        len = pathEl.getTotalLength();
        if (!len) continue;
        totalLengthsRef.current[i] = len;
        pathEl.style.strokeDasharray = `${len}`;
      }

      const value = mapProgress(progress, PATH_DEFINITIONS[i].initialLength, 1);
      pathEl.style.strokeDashoffset = `${len * (1 - value)}`;

      const leftEl = leftIconRefs.current[i];
      if (leftEl) {
        leftEl.style.borderColor =
          value > 0.05 ? "#FFFFFF" : "rgba(255,255,255,0.1)";
      }

      const rightEl = rightIconRefs.current[i];
      if (rightEl) {
        rightEl.style.borderColor =
          value >= 0.95 ? "#FFFFFF" : "rgba(255,255,255,0.1)";
      }
    }
  };

  // Cache SVG path lengths once on mount (zero getTotalLength calls during scroll)
  useEffect(() => {
    totalLengthsRef.current = PATH_DEFINITIONS.map((_, i) => {
      const pathEl = pathRefs.current[i];
      if (!pathEl) return 0;
      const len = pathEl.getTotalLength();
      pathEl.style.strokeDasharray = `${len}`;
      return len;
    });
    applyProgress(0);
  }, []);

  useImperativeHandle(ref, () => ({
    setProgress: applyProgress,
  }));

  return (
    <div
      className={cn(
        "sticky top-0 h-[75vh] md:h-screen w-full max-w-full flex flex-col justify-start pt-12 md:pt-20 overflow-hidden",
        className,
      )}
    >
      <h2 className="text-2xl font-semibold md:text-4xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent text-center font-bold tracking-tight">
        {title || "My Tech Stack & Skills"}
      </h2>
      <p className="mt-4 text-muted-foreground leading-relaxed text-center max-w-2xl mx-auto">
        {description ||
          "A visual representation of the core technologies and modern developer tools that form the foundation of my engineering toolkit."}
      </p>

      {/* Matbrew Logo di Tengah */}
      <div className="w-full h-[890px] absolute -top-48 md:-top-20 flex items-center justify-center pointer-events-none">
        <div className="relative z-30 md:mt-4 mt-2 flex flex-col items-center gap-4 pointer-events-auto">
          <div className="relative w-24 h-24 md:w-48 md:h-48 flex items-center justify-center transition-transform duration-500 hover:scale-105">
            <Image
              src="/logo-matbrew.png"
              alt="Matbrew Logo"
              width={192}
              height={192}
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>

      <svg
        width="1440"
        height="890"
        viewBox="0 0 1440 890"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute -top-48 md:-top-20 w-full"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="gemini-clip">
            <rect x="40" y="0" width="1360" height="890" />
          </clipPath>
          <linearGradient id="gemini-grad-4" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#40c9ff" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#ff00a2" />
          </linearGradient>
          <linearGradient id="gemini-grad-3" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e81cff" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#40c9ff" />
          </linearGradient>
          <linearGradient id="gemini-grad-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff00a2" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#e81cff" />
          </linearGradient>
          <linearGradient id="gemini-grad-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#40c9ff" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#e81cff" />
          </linearGradient>
          <linearGradient id="gemini-grad-0" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#e81cff" />
            <stop offset="50%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#ff00a2" />
          </linearGradient>
        </defs>

        {/* Lightweight static aura paths (replaces expensive feGaussianBlur SVG filter) */}
        {PATH_DEFINITIONS.map((pathDef) => (
          <path
            key={`aura-${pathDef.gradientId}`}
            d={pathDef.d}
            stroke={`url(#${pathDef.gradientId})`}
            strokeWidth={6}
            strokeOpacity={0.18}
            fill="none"
            clipPath="url(#gemini-clip)"
          />
        ))}

        {/* Scroll-driven animated paths updated imperatively via ref (zero React re-renders) */}
        {PATH_DEFINITIONS.map((pathDef, index) => (
          <path
            key={pathDef.gradientId}
            ref={(el) => {
              pathRefs.current[index] = el;
            }}
            d={pathDef.d}
            stroke={`url(#${pathDef.gradientId})`}
            strokeWidth={2}
            fill="none"
            clipPath="url(#gemini-clip)"
            style={{ transition: "stroke-dashoffset 120ms ease-out" }}
          />
        ))}

        {/* Left Tech Icons */}
        {LEFT_ICONS.map(({ pathIndex, y, Icon, label }) => (
          <foreignObject
            key={label}
            x={40 - 32}
            y={y - 32}
            width="64"
            height="64"
          >
            <div
              ref={(el) => {
                leftIconRefs.current[pathIndex] = el;
              }}
              title={label}
              className="w-full h-full rounded-full bg-background border border-white/10 flex items-center justify-center transition-[transform,border-color] duration-300 hover:scale-110"
            >
              <Icon size={32} color="#FFFFFF" />
            </div>
          </foreignObject>
        ))}

        {/* Right Tech Icons */}
        {RIGHT_ICONS.map(({ pathIndex, y, Icon, label }) => (
          <foreignObject
            key={label}
            x={1400 - 32}
            y={y - 32}
            width="64"
            height="64"
          >
            <div
              ref={(el) => {
                rightIconRefs.current[pathIndex] = el;
              }}
              title={label}
              className="w-full h-full rounded-full bg-background border border-white/10 flex items-center justify-center transition-[transform,border-color] duration-300 hover:scale-110"
            >
              <Icon size={32} color="#FFFFFF" />
            </div>
          </foreignObject>
        ))}
      </svg>
    </div>
  );
}
