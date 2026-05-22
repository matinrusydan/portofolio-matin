export const dynamic = 'force-dynamic';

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

const profileData = {
  name: 'Matin Rusydan',
  photo: 'foto-matin.png',
  title: 'Aspiring Software Engineer | Technology Enthusiast',
  about: 'A passionate developer exploring software engineering, web development, and data science to build impactful solutions.',
};

async function getProjects() {
  try {
    const projects = await prisma.project.findMany({
      where: { isFeatured: true },
      take: 3,
      orderBy: { orderIndex: 'asc' }
    });
    return JSON.parse(JSON.stringify(projects));
  } catch (error) {
    console.error('❌ Projects fetch error:', error);
    return [];
  }
}

async function getCertificates() {
  try {
    const certificates = await prisma.certificate.findMany({
      where: { isFeatured: true },
      orderBy: { orderIndex: 'asc' }
    });
    return JSON.parse(JSON.stringify(certificates));
  } catch (error) {
    console.error('❌ Certificates fetch error:', error);
    return [];
  }
}

export default async function HomePage() {
  const [projects, certificates] = await Promise.all([
    getProjects(),
    getCertificates()
  ]);

  return (
    <main className="relative overflow-visible">
      <IntroSection />
      <AboutSection profile={profileData} />
      <SkillsSection />
      <Suspense fallback={<div>Loading projects...</div>}>
        <ProjectsSection projects={projects.slice(0, 3)} />
      </Suspense>
      <Suspense fallback={<div>Loading certificates...</div>}>
        <CertificatesSection items={certificates} />
      </Suspense>
      <GithubSection />
      <ContactSection />
      <Footer />
    </main>
  );
}
