"use client";

import type React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export interface NavLink {
  label: string;
  href: string;
  ariaLabel: string;
}

export interface NavItem {
  label: string;
  bgColor: string;
  textColor: string;
  links?: NavLink[];
}

export interface CardNavProps {
  logo: string;
  logoAlt?: string;
  items: NavItem[];
  className?: string;
  ease?: string;
  baseColor?: string;
  menuColor?: string;
  githubUrl: string;
  githubLogo: string;
}

export function CardNav({
  logo,
  logoAlt = "Logo",
  items,
  className = "",
  baseColor = "#fff",
  menuColor = "#FFFFFF",
  githubUrl,
  githubLogo,
}: CardNavProps): React.JSX.Element {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleMenu = useCallback((): void => {
    setIsExpanded((prev) => !prev);
  }, []);

  const closeMenu = useCallback((): void => {
    setIsExpanded(false);
  }, []);

  useEffect(() => {
    if (!isExpanded) return;

    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape") {
        setIsExpanded(false);
      }
    };

    const handlePointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (
        containerRef.current &&
        target instanceof Node &&
        !containerRef.current.contains(target)
      ) {
        setIsExpanded(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("pointerdown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isExpanded]);

  const topBarBackground =
    baseColor === "transparent"
      ? "color-mix(in oklab, var(--background) 72%, transparent)"
      : baseColor;

  return (
    <div
      ref={containerRef}
      className={`card-nav-container relative z-[99] w-full ${className}`}
    >
      <nav aria-label="Primary navigation" className="card-nav relative w-full">
        {/* Fixed-height glass top bar: never animates height, so backdrop-blur never thrashes */}
        <div
          className="card-nav-top relative z-[2] flex h-[60px] w-full items-center justify-between rounded-[30px] border border-white/10 p-2 pl-[1.1rem] shadow-lg backdrop-blur-md [transform:translateZ(0)]"
          style={{ backgroundColor: topBarBackground }}
        >
          <button
            type="button"
            className={`hamburger-menu ${isExpanded ? "open" : ""} group order-2 flex h-full cursor-pointer flex-col items-center justify-center gap-[6px] rounded-full px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 md:order-none`}
            onClick={toggleMenu}
            aria-label={isExpanded ? "Close menu" : "Open menu"}
            aria-expanded={isExpanded}
            aria-controls="card-nav-menu"
            style={{ color: menuColor }}
          >
            <span
              className={`hamburger-line h-[2px] w-[22px] origin-center bg-current transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none md:w-[30px] ${
                isExpanded ? "translate-y-[4px] rotate-45" : ""
              } group-hover:opacity-75`}
            />
            <span
              className={`hamburger-line h-[2px] w-[22px] origin-center bg-current transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none md:w-[30px] ${
                isExpanded ? "-translate-y-[4px] -rotate-45" : ""
              } group-hover:opacity-75`}
            />
          </button>

          <Link
            href="/#intro"
            onClick={closeMenu}
            aria-label={logoAlt}
            className="logo-container order-1 flex items-center md:absolute md:left-1/2 md:top-1/2 md:order-none md:-translate-x-1/2 md:-translate-y-1/2"
          >
            <Image
              src={logo || "/logo-matbrew.svg"}
              alt={logoAlt}
              width={246}
              height={20}
              className="logo h-auto w-[150px] md:w-[246px]"
              priority
            />
          </Link>

          <div className="github-logo-container order-3 md:order-none">
            <Link
              href={githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
            >
              <Image
                src={githubLogo}
                alt="GitHub Logo"
                width={37}
                height={37}
                className="h-auto w-[28px] md:w-[37px]"
              />
            </Link>
          </div>
        </div>

        {/* GPU-composited dropdown panel (transform + opacity + visibility only) */}
        <div
          id="card-nav-menu"
          aria-hidden={!isExpanded}
          className={`card-nav-content absolute left-0 right-0 top-[calc(100%+10px)] z-[1] origin-top rounded-[24px] border border-white/10 bg-card/95 p-2.5 shadow-2xl transition-[transform,opacity,visibility] will-change-[transform,opacity] motion-reduce:transition-none ${
            isExpanded
              ? "pointer-events-auto visible translate-y-0 scale-100 opacity-100 duration-200 ease-out"
              : "pointer-events-none invisible -translate-y-2 scale-[0.98] opacity-0 duration-150 ease-in"
          }`}
        >
          <div className="grid max-h-[calc(100dvh-130px)] grid-cols-2 gap-2 overflow-y-auto overscroll-contain sm:grid-cols-3 md:grid-cols-6 md:gap-3">
            {items.map((item, idx) => (
              <div
                key={`${item.label}-${idx}`}
                className={`nav-card relative flex min-h-[96px] min-w-0 select-none flex-col gap-2 rounded-[14px] p-[12px_14px] transition-[transform,opacity] motion-reduce:transition-none md:min-h-[176px] md:p-[14px_16px] ${
                  isExpanded
                    ? "translate-y-0 opacity-100 duration-200 ease-out"
                    : "translate-y-2 opacity-0 duration-150 ease-in"
                }`}
                style={{
                  backgroundColor: item.bgColor,
                  color: item.textColor,
                  transitionDelay: isExpanded ? `${idx * 25}ms` : "0ms",
                }}
              >
                <div className="nav-card-label text-[17px] font-normal tracking-[-0.5px] md:text-[20px]">
                  {item.label}
                </div>
                <div className="nav-card-links mt-auto flex flex-col gap-[2px]">
                  {item.links?.map((lnk, i) => (
                    <Link
                      key={`${lnk.label}-${i}`}
                      className="nav-card-link inline-flex cursor-pointer items-center gap-[6px] text-[14px] no-underline transition-opacity duration-200 hover:opacity-75 md:text-[15px]"
                      href={lnk.href}
                      aria-label={lnk.ariaLabel}
                      tabIndex={isExpanded ? 0 : -1}
                      onClick={closeMenu}
                    >
                      <ArrowUpRight
                        className="nav-card-link-icon h-4 w-4 shrink-0"
                        aria-hidden="true"
                      />
                      {lnk.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default CardNav;
