import { ProjectCard } from "@/components/ui/project-card";
import { prisma } from "@/lib/prisma";
import Footer from "@/components/footer";
import type { Metadata } from "next";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: "Projects | Matin Rusydan",
  description: "Explore my complete list of software engineering, web development, and data science projects.",
};

async function getAllProjects() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: [
        { orderIndex: 'asc' },
        { createdAt: 'desc' }
      ]
    });
    return JSON.parse(JSON.stringify(projects));
  } catch (error) {
    console.error('❌ Projects fetch error:', error);
    return [];
  }
}

export default async function ProjectsPage() {
  const projects = await getAllProjects();

  return (
    <main className="relative overflow-visible pt-28 md:pt-36 min-h-screen flex flex-col justify-between">
      <div className="portfolio-section flex-1">
        <div className="portfolio-container">
          {/* Intro Section */}
          <div className="max-w-2xl mb-12">
            <h1 className="text-3xl font-bold md:text-5xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
              All Projects
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              Explore my complete list of works, side projects, and experiments.
              {projects.length > 0 && ` Currently showing ${projects.length} project${projects.length > 1 ? 's' : ''}.`}
            </p>
          </div>

          {/* Projects Grid */}
          {projects.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-primary/20 rounded-xl bg-background/50">
              <p className="text-muted-foreground">No projects found.</p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project: any) => (
                <div key={project.id} className="h-full">
                  <ProjectCard
                    title={project.title}
                    description={project.description}
                    tech={project.techStack}
                    image={project.imagePath || undefined}
                    link={project.projectLink || undefined}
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
