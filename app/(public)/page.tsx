export const revalidate = 3600;

import { IntroSection } from "@/components/sections/intro-section";
import { AboutSection } from "@/components/sections/about-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { CertificatesSection } from "@/components/sections/certificates-section";
import { GithubSection } from "@/components/sections/github-section";
import { ContactSection } from "@/components/sections/contact-section";
import Footer from "@/components/footer";
import { prisma } from "@/lib/prisma";
import { getSiteSettings, DEFAULT_PROFILE } from "@/lib/site-settings";
import {
  fetchGithubContributions,
  type GithubContributionsData,
} from "@/lib/github";
import {
  mergeFeaturedProjects,
  type DisplayProject,
} from "@/lib/portfolio-catalog";
import type { Certificate } from "@/types/global";

async function getProjects(): Promise<DisplayProject[]> {
  try {
    const projects = await prisma.project.findMany({
      where: {
        OR: [{ isFeatured: true }, { isActive: false }],
      },
      orderBy: { orderIndex: "asc" },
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
    return mergeFeaturedProjects(normalized, 3);
  } catch (error) {
    console.error("Projects fetch error:", error);
    return mergeFeaturedProjects([], 3);
  }
}

async function getCertificates(): Promise<Certificate[]> {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { isFeatured: true },
      orderBy: { orderIndex: "asc" },
    });
    return certificates.map((cert) => ({
      id: cert.id,
      title: cert.title,
      issuer: cert.issuer,
      imagePath: cert.imagePath ?? undefined,
      credentialUrl: cert.credentialUrl ?? undefined,
      issuedAt: cert.issuedAt?.toISOString() ?? undefined,
      category: cert.category ?? undefined,
      isFeatured: cert.isFeatured,
      orderIndex: cert.orderIndex,
      createdAt: cert.createdAt.toISOString(),
      updatedAt: cert.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error("Certificates fetch error:", error);
    return [];
  }
}

async function getInitialGithubData(): Promise<GithubContributionsData | null> {
  const username = process.env.GITHUB_USERNAME;
  if (!username) return null;
  try {
    return await fetchGithubContributions(username);
  } catch (error) {
    console.error("GitHub contributions fetch error:", error);
    return null;
  }
}

export default async function HomePage() {
  const [projects, certificates, settings, githubData] = await Promise.all([
    getProjects(),
    getCertificates(),
    getSiteSettings(),
    getInitialGithubData(),
  ]);

  return (
    <main className="relative w-full max-w-full overflow-x-clip">
      {settings.maintenanceMode && (
        <div className="fixed bottom-5 right-5 z-[110] max-w-sm rounded-lg border border-primary/30 bg-card p-4 text-sm shadow-lg">
          Situs sedang dalam mode pembaruan. Beberapa fitur mungkin sementara
          tidak tersedia.
        </div>
      )}
      <IntroSection
        ownerName={settings.ownerName}
        headlineLine1={settings.heroHeadlineLine1}
        headlineLine2={settings.heroHeadlineLine2}
        description={settings.heroDescription}
        contactEnabled={settings.contactFormEnabled}
        resumeAvailable={Boolean(settings.resumePdfUrl)}
      />
      <AboutSection
        profile={{ ...DEFAULT_PROFILE, name: settings.ownerName }}
      />
      <SkillsSection />
      <ProjectsSection projects={projects.slice(0, 3)} />
      {settings.showCertificatesSection && (
        <CertificatesSection items={certificates} />
      )}
      {settings.showGithubSection && <GithubSection initialData={githubData} />}
      <ContactSection
        enabled={settings.contactFormEnabled}
        contactEmail={settings.contactEmail}
      />
      <Footer
        ownerName={settings.ownerName}
        contactEmail={settings.contactEmail}
        githubUrl={settings.githubUrl}
        showCertificates={settings.showCertificatesSection}
        showGithub={settings.showGithubSection}
      />
    </main>
  );
}
