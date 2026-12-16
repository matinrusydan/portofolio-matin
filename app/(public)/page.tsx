export const dynamic = "force-dynamic";

import { IntroSection } from "@/components/sections/intro-section";
import { AboutSection } from "@/components/sections/about-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ProjectsSection } from "@/components/sections/projects-section";
import { CertificatesSection } from "@/components/sections/certificates-section";
import { GithubSection } from "@/components/sections/github-section";
import { ContactSection } from "@/components/sections/contact-section";
import Footer from "@/components/footer";
import { Suspense } from "react";
import { prisma } from "@/lib/prisma";
import { getSiteSettings, DEFAULT_PROFILE } from "@/lib/site-settings";
import {
  mergeFeaturedProjects,
  type DisplayProject,
} from "@/lib/portfolio-catalog";

async function getProjects(): Promise<DisplayProject[]> {
  try {
    const projects = await prisma.project.findMany({
      where: { isFeatured: true },
      take: 3,
      orderBy: { orderIndex: "asc" },
    });
    return mergeFeaturedProjects(JSON.parse(JSON.stringify(projects)), 3);
  } catch (error) {
    console.error("❌ Projects fetch error:", error);
    return mergeFeaturedProjects([], 3);
  }
}

async function getCertificates() {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { isFeatured: true },
      orderBy: { orderIndex: "asc" },
    });
    return JSON.parse(JSON.stringify(certificates));
  } catch (error) {
    console.error("❌ Certificates fetch error:", error);
    return [];
  }
}

export default async function HomePage() {
  const [projects, certificates, settings] = await Promise.all([
    getProjects(),
    getCertificates(),
    getSiteSettings(),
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
      <Suspense fallback={<div>Loading projects...</div>}>
        <ProjectsSection projects={projects.slice(0, 3)} />
      </Suspense>
      {settings.showCertificatesSection && (
        <Suspense fallback={<div>Loading certificates...</div>}>
          <CertificatesSection items={certificates} />
        </Suspense>
      )}
      {settings.showGithubSection && <GithubSection />}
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
