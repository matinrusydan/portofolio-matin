import { ProjectCard } from "@/components/ui/project-card";
import { prisma } from "@/lib/prisma";
import Footer from "@/components/footer";
import {
  mergeProjectsWithCatalog,
  type DisplayProject,
} from "@/lib/portfolio-catalog";
import type { Metadata } from "next";

export const revalidate = 3600;

export const metadata: Metadata = {
  title: "Projects & Case Studies | Matin Rusydan",
  description:
    "Explore my complete list of software engineering, full-stack web, and AI systems projects with live interactive demos.",
};

async function getAllProjects(): Promise<DisplayProject[]> {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [{ orderIndex: "asc" }, { createdAt: "desc" }],
    });
    const normalized: DisplayProject[] = projects.map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      techStack: project.techStack,
      imagePath: project.imagePath ?? undefined,
      projectLink: project.projectLink ?? undefined,
      isFeatured: project.isFeatured,
      isActive: project.isActive,
      orderIndex: project.orderIndex,
    }));
    return mergeProjectsWithCatalog(normalized);
  } catch (error) {
    console.error("Projects fetch error:", error);
    return mergeProjectsWithCatalog([]);
  }
}

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  // Calculate dynamic stats
  const totalProjects = projects.length;
  const featuredCount = projects.filter((p) => p.isFeatured).length;

  // Get unique tech count
  const allTech = projects.flatMap((p) => p.techStack || []);
  const uniqueTechCount = new Set(allTech).size;

  return (
    <main className="relative overflow-visible min-h-screen flex flex-col justify-between bg-background">
      {/* Subtle monochrome decorative layer masked seamlessly from top so header and hero share one background */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_18%,rgba(255,255,255,0.035),transparent_70%)] [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_85%,transparent_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_85%,transparent_100%)]" />

      <div className="portfolio-section pt-0 flex-1 relative z-10">
        <div className="portfolio-container">
          {/* Premium Hero Intro Section */}
          <div className="relative z-10 text-center max-w-3xl mx-auto mb-16 md:mb-24 flex flex-col items-center">
            {/* Badge */}
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 border border-primary/25 text-primary mb-6 animate-pulse">
              <span className="w-1.5 h-1.5 rounded-full bg-primary" />
              Creative Archive
            </span>

            {/* Title */}
            <h1 className="text-4xl sm:text-6xl font-extrabold font-manrope tracking-tight leading-tight text-center mb-6">
              <span className="bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent">
                Crafting Code,
              </span>
              <span className="block text-muted-foreground font-light text-3xl sm:text-5xl mt-2">
                Designing Solutions
              </span>
            </h1>

            {/* Description */}
            <p className="max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed mb-10 text-pretty">
              Welcome to my project vault. A curation of software engineering
              builds, web applications, and experimental designs that bridge
              user experience with advanced technology.
            </p>

            {/* Glassmorphism Stats Cards */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-2xl mt-4">
              {/* Stat 1 */}
              <div className="p-4 rounded-xl bg-background/50 border border-primary/10 backdrop-blur-md flex flex-col items-center justify-center hover:border-primary/20 transition-all duration-300 group hover:-translate-y-0.5">
                <span className="text-2xl md:text-4xl font-bold text-foreground font-poppins">
                  {totalProjects}
                </span>
                <span className="text-[10px] md:text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider group-hover:text-primary transition-colors">
                  Total Builds
                </span>
              </div>
              {/* Stat 2 */}
              <div className="p-4 rounded-xl bg-background/50 border border-primary/10 backdrop-blur-md flex flex-col items-center justify-center hover:border-primary/20 transition-all duration-300 group hover:-translate-y-0.5">
                <span className="text-2xl md:text-4xl font-bold text-foreground font-poppins">
                  {featuredCount}
                </span>
                <span className="text-[10px] md:text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider group-hover:text-primary transition-colors">
                  Featured
                </span>
              </div>
              {/* Stat 3 */}
              <div className="p-4 rounded-xl bg-background/50 border border-primary/10 backdrop-blur-md flex flex-col items-center justify-center hover:border-primary/20 transition-all duration-300 group hover:-translate-y-0.5">
                <span className="text-2xl md:text-4xl font-bold text-foreground font-poppins">
                  {uniqueTechCount}
                </span>
                <span className="text-[10px] md:text-xs text-muted-foreground font-medium mt-1 uppercase tracking-wider group-hover:text-primary transition-colors">
                  Technologies
                </span>
              </div>
            </div>
          </div>

          {/* Section Heading for Grid */}
          <div className="flex items-center justify-between mb-8 border-b border-primary/10 pb-4">
            <h2 className="text-xl font-semibold text-foreground">
              Project Index
            </h2>
            <span className="text-xs text-muted-foreground">
              Showing all {projects.length} results
            </span>
          </div>

          {/* Projects Grid */}
          {projects.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-primary/20 rounded-xl bg-background/50">
              <p className="text-muted-foreground">No projects found.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <div key={project.id} className="h-full">
                  <ProjectCard
                    title={project.title}
                    description={project.description}
                    tech={project.techStack}
                    image={project.imagePath || undefined}
                    link={project.projectLink || undefined}
                    demoUrl={project.demoUrl || undefined}
                    githubUrl={project.githubUrl || undefined}
                    caseStudySlug={project.slug || undefined}
                    category={project.category || undefined}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </main>
  );
}
