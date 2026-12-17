import { afterEach, describe, expect, it, vi } from "vitest";
import {
  getCaseStudyBySlug,
  getPortfolioCaseStudies,
  mergeFeaturedProjects,
  mergeProjectsWithCatalog,
  type DisplayProject,
} from "@/lib/portfolio-catalog";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("portfolio-catalog", () => {
  it("exposes all 8 verified portfolio case studies with GitHub repos", () => {
    const studies = getPortfolioCaseStudies();
    expect(studies).toHaveLength(8);
    expect(studies.map((s) => s.slug)).toEqual([
      "tien-salon-demo",
      "personal-ai-workspace-demo",
      "jokiintugas-demo",
      "smart-library-demo",
      "smart-parking-iot-demo",
      "thread-of-hope-demo",
      "e-raport-digital-demo",
      "e-voting-school-demo",
    ]);
    for (const study of studies) {
      expect(study.githubUrl).toMatch(/^https:\/\/github\.com\/matinrusydan\//);
      expect(study.imagePath).toBe(`/demos/${study.slug}.png`);
      expect(study.imagePath).not.toMatch(/project-preview-|placeholder/i);
      expect(study.highlights.length).toBeGreaterThanOrEqual(4);
      expect(study.securityAndSimulation.length).toBeGreaterThanOrEqual(2);
      expect(study.verifiedChecks.length).toBeGreaterThanOrEqual(4);
      expect(study.demoCredentials.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("reads configured Vercel Live Demo URLs and ignores invalid URLs", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      "https://tien-salon-demo.vercel.app/",
    );
    vi.stubEnv("NEXT_PUBLIC_DEMO_PAW_URL", "javascript:alert(1)");

    const tien = getCaseStudyBySlug("tien-salon-demo");
    const paw = getCaseStudyBySlug("personal-ai-workspace-demo");
    expect(tien?.liveDemoUrl).toBe("https://tien-salon-demo.vercel.app");
    expect(paw?.liveDemoUrl).toBeNull();
  });

  it("falls back cleanly to the curated catalog when no database projects exist", () => {
    const items = mergeProjectsWithCatalog([]);
    expect(items).toHaveLength(8);
    expect(items.filter((i) => i.isFeatured)).toHaveLength(4);
  });

  it("deduplicates all existing DB projects without duplicates while preserving images and live links", () => {
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      "https://tien-salon-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_JOKIINTUGAS_URL",
      "https://jokiintugas-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_PAW_URL",
      "https://personal-ai-workspace-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_SMART_LIBRARY_URL",
      "https://smart-library-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_SMART_PARKING_URL",
      "https://smart-parking-iot-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_THREAD_OF_HOPE_URL",
      "https://thread-of-hope-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_ERAPORT_URL",
      "https://e-raport-digital-demo.vercel.app",
    );
    vi.stubEnv(
      "NEXT_PUBLIC_DEMO_EVOTING_URL",
      "https://e-voting-school-demo.vercel.app",
    );

    const dbRows: DisplayProject[] = [
      {
        id: "db-eraport",
        title: "E-Raport Digital Pesantren",
        description: "Academic report card platform",
        techStack: ["Next.js", "Prisma"],
        imagePath: "/uploads/eraport.png",
        projectLink: "https://e-raport-v4.vercel.app/",
        isFeatured: true,
        orderIndex: 0,
      },
      {
        id: "db-evoting",
        title: "E-Voting OSIS & MPK",
        description: "School e-voting platform",
        techStack: ["Next.js", "Prisma"],
        imagePath: "/uploads/evoting.png",
        projectLink: "",
        isFeatured: false,
        orderIndex: 0,
      },
      {
        id: "db-parking",
        title: "Prototype Sistem Parkir Otomatis Berbasis IoT",
        description: "ESP32 IoT parking system",
        techStack: ["ESP32", "Next.js"],
        imagePath: "/uploads/parking.png",
        projectLink: "",
        isFeatured: false,
        orderIndex: 0,
      },
      {
        id: "db-hope",
        title: "Thread  Of Hope",
        description: "Mental health community",
        techStack: ["Next.js"],
        imagePath: "/uploads/hope.png",
        projectLink: "https://thread-of-hope-five.vercel.app/",
        isFeatured: false,
        orderIndex: 0,
      },
      {
        id: "db-tien",
        title: "TIEN SALON",
        description: "Salon booking & AI consultation",
        techStack: ["Next.js", "Express"],
        imagePath: "https://example.blob.vercel-storage.com/tien.png",
        projectLink: "https://tiensalon.my.id/",
        isFeatured: true,
        orderIndex: 0,
      },
      {
        id: "db-joki",
        title: "Jokiin Tugas",
        description: "Order & QRIS payment platform",
        techStack: ["Next.js", "PostgreSQL"],
        imagePath: "https://example.blob.vercel-storage.com/joki.png",
        projectLink: "https://jokiintugas.com/",
        isFeatured: true,
        orderIndex: 0,
      },
    ];

    const merged = mergeProjectsWithCatalog(dbRows);
    expect(merged).toHaveLength(8);

    const tien = merged.find((p) => p.id === "db-tien");
    expect(tien?.slug).toBe("tien-salon-demo");
    expect(tien?.imagePath).toBe(
      "https://example.blob.vercel-storage.com/tien.png",
    );
    expect(tien?.projectLink).toBe("https://tien-salon-demo.vercel.app");
    expect(tien?.demoUrl).toBe("https://tien-salon-demo.vercel.app");

    const parking = merged.find((p) => p.id === "db-parking");
    expect(parking?.slug).toBe("smart-parking-iot-demo");
    expect(parking?.demoUrl).toBe("https://smart-parking-iot-demo.vercel.app");

    const hope = merged.find((p) => p.id === "db-hope");
    expect(hope?.slug).toBe("thread-of-hope-demo");
    expect(hope?.demoUrl).toBe("https://thread-of-hope-demo.vercel.app");

    const eraport = merged.find((p) => p.id === "db-eraport");
    expect(eraport?.slug).toBe("e-raport-digital-demo");
    expect(eraport?.demoUrl).toBe("https://e-raport-digital-demo.vercel.app");

    const evoting = merged.find((p) => p.id === "db-evoting");
    expect(evoting?.slug).toBe("e-voting-school-demo");
    expect(evoting?.demoUrl).toBe("https://e-voting-school-demo.vercel.app");

    expect(
      merged.filter((p) => p.slug === "e-raport-digital-demo"),
    ).toHaveLength(1);
    expect(
      merged.filter((p) => p.slug === "e-voting-school-demo"),
    ).toHaveLength(1);

    const featured = mergeFeaturedProjects(
      dbRows.filter((row) => row.isFeatured),
      3,
    );
    expect(featured).toHaveLength(3);
    expect(featured.find((p) => p.id === "db-tien")?.demoUrl).toBe(
      "https://tien-salon-demo.vercel.app",
    );
    expect(featured.find((p) => p.id === "db-tien")?.projectLink).toBe(
      "https://tien-salon-demo.vercel.app",
    );
  });

  it("replaces empty or placeholder DB thumbnails with verified real demo screenshots", () => {
    const dbRows: DisplayProject[] = [
      {
        id: "db-paw",
        title: "Personal AI Workspace",
        description: "Workspace OS",
        techStack: ["Next.js"],
        imagePath: "/project-preview-two.jpg",
        isFeatured: true,
        orderIndex: 0,
      },
      {
        id: "db-lib",
        title: "Smart Library Web",
        description: "Library system",
        techStack: ["Next.js"],
        imagePath: "/placeholder.svg",
        isFeatured: false,
        orderIndex: 1,
      },
    ];

    const merged = mergeProjectsWithCatalog(dbRows);
    expect(merged.find((p) => p.id === "db-paw")?.imagePath).toBe(
      "/demos/personal-ai-workspace-demo.png",
    );
    expect(merged.find((p) => p.id === "db-lib")?.imagePath).toBe(
      "/demos/smart-library-demo.png",
    );

    const featured = mergeFeaturedProjects(dbRows.slice(0, 1), 1);
    expect(featured[0]?.imagePath).toBe(
      "/demos/personal-ai-workspace-demo.png",
    );
  });

  it("hides inactive DB projects and suppresses their matching static catalog entries", () => {
    const dbRows: DisplayProject[] = [
      {
        id: "db-joki",
        title: "Jokiin Tugas",
        description: "Order & QRIS payment platform",
        techStack: ["Next.js", "PostgreSQL"],
        imagePath: "https://example.blob.vercel-storage.com/joki.png",
        projectLink: "https://jokiintugas.com/",
        isFeatured: true,
        isActive: false,
        orderIndex: 0,
      },
      {
        id: "db-tien",
        title: "TIEN SALON",
        description: "Salon booking & AI consultation",
        techStack: ["Next.js", "Express"],
        imagePath: "https://example.blob.vercel-storage.com/tien.png",
        projectLink: "https://tiensalon.my.id/",
        isFeatured: true,
        isActive: true,
        orderIndex: 1,
      },
      {
        id: "db-custom-hidden",
        title: "Private Internal Prototype",
        description: "Should remain hidden",
        techStack: ["Python"],
        isFeatured: false,
        isActive: false,
        orderIndex: 2,
      },
    ];

    const merged = mergeProjectsWithCatalog(dbRows);
    expect(merged.find((p) => p.id === "db-joki")).toBeUndefined();
    expect(merged.find((p) => p.slug === "jokiintugas-demo")).toBeUndefined();
    expect(merged.find((p) => p.id === "db-custom-hidden")).toBeUndefined();
    expect(merged.find((p) => p.id === "db-tien")).toBeDefined();
    expect(merged).toHaveLength(7);

    const featured = mergeFeaturedProjects(dbRows, 3);
    expect(featured.find((p) => p.slug === "jokiintugas-demo")).toBeUndefined();
    expect(featured.find((p) => p.id === "db-tien")).toBeDefined();
    expect(featured).toHaveLength(3);
  });
});
