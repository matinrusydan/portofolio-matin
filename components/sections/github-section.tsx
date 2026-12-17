"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ContributionDay, GithubContributionsData } from "@/lib/github";

interface GithubSectionProps {
  initialData?: GithubContributionsData | null;
}

interface HoveredTooltipState {
  text: string;
  x: number;
  y: number;
}

function getColorClass(level: ContributionDay["level"]): string {
  switch (level) {
    case "NONE":
      return "bg-white/5 border border-white/5 hover:bg-white/10";
    case "FIRST_QUARTILE":
      return "bg-cyan-500/25 border border-cyan-500/10 shadow-[0_0_6px_rgba(6,182,212,0.15)] hover:bg-cyan-500/40";
    case "SECOND_QUARTILE":
      return "bg-fuchsia-500/45 border border-fuchsia-500/10 shadow-[0_0_8px_rgba(217,70,239,0.25)] hover:bg-fuchsia-500/60";
    case "THIRD_QUARTILE":
      return "bg-rose-500/70 border border-rose-500/10 shadow-[0_0_10px_rgba(244,63,94,0.4)] hover:bg-rose-500/90";
    case "FOURTH_QUARTILE":
      return "bg-white border border-white shadow-[0_0_12px_rgba(255,255,255,0.75)] hover:scale-110";
    default:
      return "bg-white/5 border border-white/5";
  }
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function GithubSection({
  initialData = null,
}: GithubSectionProps): React.JSX.Element {
  const [data, setData] = React.useState<GithubContributionsData | null>(
    initialData,
  );
  const [loading, setLoading] = React.useState(!initialData);
  const [hovered, setHovered] = React.useState<HoveredTooltipState | null>(
    null,
  );
  const cardRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (initialData) return;

    let cancelled = false;
    async function loadContributions(): Promise<void> {
      try {
        const res = await fetch("/api/github-contributions");
        if (!res.ok) throw new Error("Failed to fetch");
        const json = (await res.json()) as GithubContributionsData;
        if (!cancelled) setData(json);
      } catch (err) {
        console.error("Error fetching github contributions:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void loadContributions();

    return () => {
      cancelled = true;
    };
  }, [initialData]);

  const handleCellEnter = React.useCallback(
    (
      event:
        | React.MouseEvent<HTMLButtonElement>
        | React.FocusEvent<HTMLButtonElement>,
      day: ContributionDay,
    ): void => {
      const cardEl = cardRef.current;
      if (!cardEl) return;
      const cellRect = event.currentTarget.getBoundingClientRect();
      const cardRect = cardEl.getBoundingClientRect();
      const countText = day.count === 0 ? "No" : `${day.count}`;
      setHovered({
        text: `${countText} contributions on ${formatDate(day.date)}`,
        x: cellRect.left - cardRect.left + cellRect.width / 2,
        y: cellRect.top - cardRect.top,
      });
    },
    [],
  );

  const handleCellLeave = React.useCallback((): void => {
    setHovered(null);
  }, []);

  return (
    <section
      id="github"
      className="portfolio-section relative w-full max-w-full overflow-hidden bg-background text-foreground border-t border-primary/10"
    >
      <div className="portfolio-container">
        <div className="flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16">
          {/* Kolom Teks / Stats */}
          <motion.div
            className="flex-1 text-center lg:text-left max-w-sm w-full"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
          >
            <h2 className="text-2xl font-semibold md:text-4xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
              GitHub Activities
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-6">
              My open-source contributions, repository updates, and coding
              consistency over the past year.
            </p>

            <div className="inline-block text-left rounded-xl border border-primary/20 bg-background/90 p-5 backdrop-blur-md shadow-lg w-full max-w-[280px]">
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Total Contributions
              </div>
              <div className="text-4xl font-extrabold text-white mt-1.5 font-manrope">
                {loading ? (
                  <span className="inline-block w-24 h-9 bg-white/10 rounded animate-pulse" />
                ) : (
                  data?.totalContributions?.toLocaleString() || "0"
                )}
              </div>
              <div className="text-xs text-primary/80 mt-2 font-medium flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                Active Developer status
              </div>
            </div>
          </motion.div>

          {/* Kolom Heatmap Calendar */}
          <motion.div
            className="flex-[2] w-full max-w-4xl overflow-hidden"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            viewport={{ once: true }}
          >
            <div
              ref={cardRef}
              onMouseLeave={handleCellLeave}
              className="relative rounded-xl border border-primary/10 bg-background/50 p-6 backdrop-blur-sm shadow-md"
            >
              {/* Single shared floating tooltip instead of 371 Radix Tooltip instances */}
              {hovered && (
                <div
                  role="tooltip"
                  className="pointer-events-none absolute z-30 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md border border-primary/20 bg-card px-2.5 py-1.5 font-manrope text-xs font-semibold text-white shadow-lg"
                  style={{ left: hovered.x, top: hovered.y - 8 }}
                >
                  {hovered.text}
                </div>
              )}

              <div className="flex flex-col gap-2 w-full overflow-x-auto scrollbar-thin pb-4">
                {/* Month Labels */}
                <div className="flex text-[10px] text-muted-foreground font-semibold h-4 pl-[34px] min-w-[700px]">
                  {loading ? (
                    <div className="w-full h-full bg-white/5 rounded animate-pulse" />
                  ) : (
                    data?.months.map((month, index) => (
                      <div
                        key={`${month.name}-${month.year}-${index}`}
                        style={{ width: `${month.totalWeeks * 13}px` }}
                        className="flex-shrink-0 text-left"
                      >
                        {month.name}
                      </div>
                    ))
                  )}
                </div>

                {/* Grid Container (Weekday labels + Calendar columns) */}
                <div className="flex gap-2 min-w-[700px]">
                  {/* Weekday labels */}
                  <div className="flex flex-col justify-between text-[10px] text-muted-foreground font-medium pr-1 h-[88px] pt-[2px] w-[26px] text-right flex-shrink-0 select-none">
                    <span className="h-[10px] leading-none"></span>
                    <span className="h-[10px] leading-none">Mon</span>
                    <span className="h-[10px] leading-none"></span>
                    <span className="h-[10px] leading-none">Wed</span>
                    <span className="h-[10px] leading-none"></span>
                    <span className="h-[10px] leading-none">Fri</span>
                    <span className="h-[10px] leading-none"></span>
                  </div>

                  {/* Heatmap Columns */}
                  <div className="flex gap-[3px]">
                    {loading
                      ? Array.from({ length: 53 }).map((_, wIndex) => (
                          <div key={wIndex} className="flex flex-col gap-[3px]">
                            {Array.from({ length: 7 }).map((_, dIndex) => (
                              <div
                                key={dIndex}
                                className="w-[10px] h-[10px] rounded-[2px] bg-white/5 animate-pulse"
                              />
                            ))}
                          </div>
                        ))
                      : data?.weeks.map((week, wIndex) => (
                          <div key={wIndex} className="flex flex-col gap-[3px]">
                            {week.contributionDays.map((day) => (
                              <button
                                key={day.date}
                                type="button"
                                aria-label={`${day.count === 0 ? "No" : day.count} contributions on ${day.date}`}
                                onMouseEnter={(e) => handleCellEnter(e, day)}
                                onFocus={(e) => handleCellEnter(e, day)}
                                onBlur={handleCellLeave}
                                className={cn(
                                  "w-[10px] h-[10px] rounded-[2px] p-0 transition-transform duration-150 cursor-pointer select-none focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary",
                                  getColorClass(day.level),
                                )}
                              />
                            ))}
                          </div>
                        ))}
                  </div>
                </div>
              </div>

              {/* Heatmap Legend */}
              <div className="flex items-center justify-between mt-4 text-[10px] text-muted-foreground font-medium pt-2 border-t border-primary/5">
                <div>Activity scale calendar</div>
                <div className="flex items-center gap-1.5 select-none">
                  <span>Less</span>
                  <div className="w-[10px] h-[10px] rounded-[2px] bg-white/5" />
                  <div className="w-[10px] h-[10px] rounded-[2px] bg-cyan-500/25 border border-cyan-500/10" />
                  <div className="w-[10px] h-[10px] rounded-[2px] bg-fuchsia-500/45 border border-fuchsia-500/10" />
                  <div className="w-[10px] h-[10px] rounded-[2px] bg-rose-500/70 border border-rose-500/10" />
                  <div className="w-[10px] h-[10px] rounded-[2px] bg-white shadow-[0_0_6px_rgba(255,255,255,0.7)]" />
                  <span>More</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
