import { prisma } from "@/lib/prisma";

export const SITE_SETTINGS_ID = "portfolio";

export const DEFAULT_PROFILE = {
  name: "Matin Rusydan",
  photo: "/foto-matin.webp",
  title: "Aspiring Software Engineer | Technology Enthusiast",
  about:
    "A passionate developer exploring software engineering, web development, and data science to build impactful solutions.",
};

export const DEFAULT_SITE_SETTINGS = {
  ownerName: "Matin Rusydan",
  heroHeadline: "Technology Enthusiast",
  heroHeadlineLine1: "Technology",
  heroHeadlineLine2: "Enthusiast",
  heroDescription: "Bridging User Experience and Advanced Technologies",
  contactEmail: null as string | null,
  githubUrl: "https://github.com/matinrusydan" as string | null,
  resumePdfUrl: null as string | null,
  resumePdfName: null as string | null,
  resumePdfSize: null as number | null,
  resumePdfPageCount: null as number | null,
  resumePdfUpdatedAt: null as Date | null,
  contactFormEnabled: true,
  showCertificatesSection: true,
  showGithubSection: true,
  maintenanceMode: false,
};

function getDefaultSiteSettings() {
  return {
    id: SITE_SETTINGS_ID,
    ...DEFAULT_SITE_SETTINGS,
    createdAt: null,
    updatedAt: null,
  };
}

export async function getSiteSettings() {
  if (!("siteSettings" in prisma) || !prisma.siteSettings) {
    return getDefaultSiteSettings();
  }

  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: SITE_SETTINGS_ID },
    });

    return settings ?? getDefaultSiteSettings();
  } catch (error) {
    console.warn("Site settings unavailable; using defaults:", error);
    return getDefaultSiteSettings();
  }
}
