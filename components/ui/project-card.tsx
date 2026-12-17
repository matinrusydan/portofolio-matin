import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Badge } from "./badge";
import {
  ArrowUpRight,
  BookOpen,
  ExternalLink,
  Github,
  Globe,
} from "lucide-react";

interface ProjectCardProps {
  title: string;
  description: string;
  tech: string[];
  image?: string;
  link?: string;
  demoUrl?: string;
  githubUrl?: string;
  caseStudySlug?: string;
  category?: string;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
  title,
  description,
  tech,
  image,
  link,
  demoUrl,
  githubUrl,
  caseStudySlug,
  category,
}) => {
  const distinctSiteLink =
    link && (!demoUrl || link.replace(/\/$/, "") !== demoUrl.replace(/\/$/, ""))
      ? link
      : undefined;

  const normalizedImage = image
    ? image.startsWith("http") ||
      image.startsWith("/") ||
      image.startsWith("data:")
      ? image
      : `/${image}`
    : undefined;

  return (
    <div className="bg-background text-foreground rounded-xl shadow-lg p-6 flex flex-col gap-4 border border-primary/10 hover:border-primary/30 hover:shadow-primary/20 transition-[border-color,box-shadow] duration-300 h-full">
      {normalizedImage && (
        <div className="relative w-full h-36 rounded-lg overflow-hidden bg-gradient-to-br from-muted to-muted/50">
          <Image
            src={normalizedImage}
            alt={title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 380px"
            className="object-cover object-top hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      <div className="flex-1 flex flex-col">
        {category && (
          <span className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-primary/80">
            {category}
          </span>
        )}
        <h3 className="text-lg font-semibold mb-2 text-foreground leading-snug">
          {title}
        </h3>
        <p className="text-muted-foreground text-sm leading-relaxed mb-4 flex-1 line-clamp-3">
          {description}
        </p>
        <div className="flex flex-wrap gap-1.5 mb-4">
          {tech.slice(0, 6).map((techItem, index) => (
            <Badge
              key={`${techItem}-${index}`}
              variant="secondary"
              className="text-xs bg-primary/10 text-primary border border-primary/20 hover:bg-primary/20 transition-colors"
            >
              {techItem}
            </Badge>
          ))}
        </div>
        {(caseStudySlug || demoUrl || distinctSiteLink || githubUrl) && (
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-primary/10">
            {caseStudySlug && (
              <Link
                href={`/projects/${caseStudySlug}`}
                className="inline-flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors text-xs font-semibold group"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Case Study
                <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
              </Link>
            )}
            {demoUrl && (
              <a
                href={demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-foreground hover:text-primary transition-colors text-xs font-medium"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Live Demo
              </a>
            )}
            {distinctSiteLink && (
              <a
                href={distinctSiteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors text-xs font-medium group"
              >
                <Globe className="w-3.5 h-3.5" />
                {demoUrl ? "Live Site" : "View Project"}
              </a>
            )}
            {githubUrl && (
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors text-xs font-medium"
              >
                <Github className="w-3.5 h-3.5" />
                GitHub
              </a>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
