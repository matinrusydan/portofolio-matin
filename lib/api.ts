// lib/api.ts
export function getBaseUrl() {
  if (typeof window !== "undefined") {
    // Client side
    return process.env.NEXT_PUBLIC_BASE_URL || window.location.origin;
  } else {
    // Server side
    return (
      process.env.BASE_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "http://localhost:3000")
    );
  }
}

export const BASE_URL = getBaseUrl();

export const apiEndpoints = {
  projects: "/api/projects",
  certificates: "/api/certificates",
  contact: "/api/contact",
  settings: "/api/settings",
  resume: "/api/resume",
  resumeSettings: "/api/settings/resume",
};

export const getUploadUrl = (filename: string): string => {
  if (filename.startsWith("http")) return filename;
  if (filename.startsWith("/uploads/")) return `${BASE_URL}${filename}`;
  return `${BASE_URL}/uploads/${filename}`;
};
