"use client";

import React, { useCallback, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import "@/styles/ProfileCard.css";

const ANIMATION_CONFIG = {
  SMOOTH_DURATION: 600,
};

const clamp = (value: number, min = 0, max = 100): number =>
  Math.min(Math.max(value, min), max);
const round = (value: number, precision = 3): number =>
  parseFloat(value.toFixed(precision));
const adjust = (
  value: number,
  fromMin: number,
  fromMax: number,
  toMin: number,
  toMax: number,
): number =>
  round(toMin + ((toMax - toMin) * (value - fromMin)) / (fromMax - fromMin));
const easeInOutCubic = (x: number): number =>
  x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

interface ProfileCardProps {
  avatarUrl: string;
  className?: string;
  enableTilt?: boolean;
  name?: string;
  title?: string;
  handle?: string;
  status?: string;
  contactText?: string;
  showUserInfo?: boolean;
  onContactClick?: () => void;
}

const ProfileCardComponent: React.FC<ProfileCardProps> = ({
  avatarUrl,
  className = "",
  enableTilt = true,
  name = "Matin Rusydan",
  title = "Aspiring Software Engineer",
  handle = "matinrusydan",
  status = "Online",
  contactText = "Contact Me",
  showUserInfo = true,
  onContactClick,
}) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLElement>(null);
  const rectRef = useRef<DOMRect | null>(null);

  const animationHandlers = useMemo(() => {
    if (!enableTilt) return null;
    let rafId: number | null = null;

    const updateCardTransform = (
      offsetX: number,
      offsetY: number,
      width: number,
      height: number,
      wrap: HTMLDivElement,
    ): void => {
      if (width <= 0 || height <= 0) return;
      const percentX = clamp((100 / width) * offsetX);
      const percentY = clamp((100 / height) * offsetY);
      const centerX = percentX - 50;
      const centerY = percentY - 50;

      wrap.style.setProperty("--pointer-x", `${percentX}%`);
      wrap.style.setProperty("--pointer-y", `${percentY}%`);
      wrap.style.setProperty(
        "--background-x",
        `${adjust(percentX, 0, 100, 35, 65)}%`,
      );
      wrap.style.setProperty(
        "--background-y",
        `${adjust(percentY, 0, 100, 35, 65)}%`,
      );
      wrap.style.setProperty(
        "--pointer-from-center",
        `${clamp(Math.hypot(centerY, centerX) / 50, 0, 1)}`,
      );
      wrap.style.setProperty("--rotate-x", `${round(-(centerX / 4))}deg`);
      wrap.style.setProperty("--rotate-y", `${round(centerY / 4)}deg`);
    };

    const createSmoothAnimation = (
      duration: number,
      startX: number,
      startY: number,
      width: number,
      height: number,
      wrap: HTMLDivElement,
    ): void => {
      const startTime = performance.now();
      const targetX = width / 2;
      const targetY = height / 2;

      const animationLoop = (currentTime: number): void => {
        const elapsed = currentTime - startTime;
        const progress = clamp(elapsed / duration, 0, 1);
        const easedProgress = easeInOutCubic(progress);

        const currentX = adjust(easedProgress, 0, 1, startX, targetX);
        const currentY = adjust(easedProgress, 0, 1, startY, targetY);

        updateCardTransform(currentX, currentY, width, height, wrap);

        if (progress < 1) {
          rafId = requestAnimationFrame(animationLoop);
        } else {
          rafId = null;
        }
      };
      rafId = requestAnimationFrame(animationLoop);
    };

    return {
      updateCardTransform,
      createSmoothAnimation,
      cancelAnimation: (): void => {
        if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      },
    };
  }, [enableTilt]);

  const handlePointerEnter = useCallback((): void => {
    const card = cardRef.current;
    const wrap = wrapRef.current;
    if (!card || !wrap || !animationHandlers) return;
    animationHandlers.cancelAnimation();
    rectRef.current = card.getBoundingClientRect();
    wrap.classList.add("active");
    wrap.style.setProperty("--card-opacity", "1");
  }, [animationHandlers]);

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>): void => {
      const card = cardRef.current;
      const wrap = wrapRef.current;
      if (!card || !wrap || !animationHandlers) return;
      const rect = rectRef.current ?? card.getBoundingClientRect();
      rectRef.current = rect;
      animationHandlers.updateCardTransform(
        event.clientX - rect.left,
        event.clientY - rect.top,
        rect.width,
        rect.height,
        wrap,
      );
    },
    [animationHandlers],
  );

  const handlePointerLeave = useCallback(
    (event: React.PointerEvent<HTMLElement>): void => {
      const card = cardRef.current;
      const wrap = wrapRef.current;
      if (!card || !wrap || !animationHandlers) return;

      const rect = rectRef.current ?? card.getBoundingClientRect();
      rectRef.current = null;
      animationHandlers.createSmoothAnimation(
        ANIMATION_CONFIG.SMOOTH_DURATION,
        event.clientX - rect.left,
        event.clientY - rect.top,
        rect.width,
        rect.height,
        wrap,
      );
      wrap.classList.remove("active");
      wrap.style.setProperty("--card-opacity", "0");
    },
    [animationHandlers],
  );

  useEffect(() => {
    return () => {
      animationHandlers?.cancelAnimation();
    };
  }, [animationHandlers]);

  return (
    <div ref={wrapRef} className={`pc-card-wrapper ${className}`.trim()}>
      <section
        ref={cardRef}
        className="pc-card"
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="pc-inside">
          <div className="pc-shine" />
          <div className="pc-glare" />
          <div className="pc-avatar-content">
            <Image
              className="avatar object-cover object-top"
              src={avatarUrl}
              alt={`${name || "User"} avatar`}
              fill
              sizes="(max-width: 768px) 90vw, 380px"
            />
          </div>
          <div className="pc-text-content">
            <div className="pc-details">
              <h3>{name}</h3>
              <p>{title}</p>
            </div>
            {showUserInfo && (
              <div className="pc-user-info">
                <div className="pc-user-text">
                  <div className="pc-handle">@{handle}</div>
                  <div className="pc-status">{status}</div>
                </div>
                <button
                  className="pc-contact-btn"
                  onClick={onContactClick}
                  type="button"
                  aria-label={`Contact ${name || "user"}`}
                >
                  {contactText}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

const ProfileCard = React.memo(ProfileCardComponent);
export default ProfileCard;
