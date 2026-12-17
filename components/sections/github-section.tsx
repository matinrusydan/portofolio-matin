"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";

interface ContributionDay {
  date: string;
  count: number;
  level:
    | "NONE"
    | "FIRST_QUARTILE"
    | "SECOND_QUARTILE"
    | "THIRD_QUARTILE"
    | "FOURTH_QUARTILE";
}

interface ContributionWeek {
  contributionDays: ContributionDay[];
}

interface ContributionMonth {
  name: string;
  year: number;
  totalWeeks: number;
}

interface GithubContributionsResponse {
  totalContributions: number;
  weeks: ContributionWeek[];
  months: ContributionMonth[];
}

export function GithubSection() {
  const [data, setData] = React.useState<GithubContributionsResponse | null>(
    null,
  );
  const [loading, setLoading] = React.useState(true);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    async function loadContributions() {
      try {
        const res = await fetch("/api/github-contributions");
        if (!res.ok) throw new Error("Failed to fetch");
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error("Error fetching github contributions:", err);
      } finally {
        setLoading(false);
      }
    }
    loadContributions();
  }, []);

  const getColorClass = (level: string) => {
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
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (!mounted) {
    return (
      <section
        id="github"
        className="portfolio-section relative w-full bg-background text-foreground border-t border-primary/10"
      >
        <div className="portfolio-container h-[300px]"></div>
      </section>
    );
  }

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
            <div className="rounded-xl border border-primary/10 bg-background/50 p-6 backdrop-blur-sm shadow-md">
              <TooltipProvider>
                <div className="flex flex-col gap-2 w-full overflow-x-auto scrollbar-thin pb-4">
                  {/* Month Labels */}
                  <div className="flex text-[10px] text-muted-foreground font-semibold h-4 pl-[34px] min-w-[700px]">
                    {loading ? (
                      <div className="w-full h-full bg-white/5 rounded animate-pulse" />
                    ) : (
                      data?.months.map((month, index) => (
                        <div
                          key={index}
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
                            <div
                              key={wIndex}
                              className="flex flex-col gap-[3px]"
                            >
                              {Array.from({ length: 7 }).map((_, dIndex) => (
                                <div
                                  key={dIndex}
                                  className="w-[10px] h-[10px] rounded-[2px] bg-white/5 animate-pulse"
                                />
                              ))}
                            </div>
                          ))
                        : data?.weeks.map((week, wIndex) => (
                            <div
                              key={wIndex}
                              className="flex flex-col gap-[3px]"
                            >
                              {week.contributionDays.map((day, dIndex) => (
                                <Tooltip key={dIndex}>
                                  <TooltipTrigger asChild>
                                    <div
                                      className={cn(
                                        "w-[10px] h-[10px] rounded-[2px] transition-all duration-200 cursor-pointer select-none",
                                        getColorClass(day.level),
                                      )}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent
                                    side="top"
                                    align="center"
                                    className="bg-card border border-primary/20 text-white font-manrope font-semibold text-xs"
                                  >
                                    <span>
                                      {day.count === 0 ? "No" : day.count}{" "}
                                      contributions on {formatDate(day.date)}
                                    </span>
                                  </TooltipContent>
                                </Tooltip>
                              ))}
                            </div>
                          ))}
                    </div>
                  </div>
                </div>
              </TooltipProvider>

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
