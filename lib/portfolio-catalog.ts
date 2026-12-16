export interface CaseStudyCredential {
  role: string;
  email: string;
  password: string;
  note?: string;
}

export interface PortfolioCaseStudy {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  category: string;
  description: string;
  techStack: string[];
  imagePath: string;
  githubUrl: string;
  liveDemoEnvKey: string;
  liveDemoUrl: string | null;
  productionUrl?: string;
  matchAliases: string[];
  isFeatured: boolean;
  orderIndex: number;
  problem: string;
  solution: string;
  architectureDiagram: string;
  highlights: string[];
  securityAndSimulation: string[];
  verifiedChecks: string[];
  demoCredentials: CaseStudyCredential[];
}

export interface DisplayProject {
  id: string;
  slug?: string;
  title: string;
  description: string;
  techStack: string[];
  imagePath?: string;
  projectLink?: string;
  demoUrl?: string;
  githubUrl?: string;
  category?: string;
  isFeatured: boolean;
  orderIndex: number;
}

function cleanEnvUrl(value: string | undefined): string | null {
  const trimmed = value?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:")
      return null;
    return parsed.toString().replace(/\/$/, "");
  } catch {
    return null;
  }
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function findMatchingStudy(
  project: DisplayProject,
  studies: PortfolioCaseStudy[],
): PortfolioCaseStudy | undefined {
  const normalizedTitle = normalizeText(project.title);
  const normalizedLink = project.projectLink
    ?.trim()
    .toLowerCase()
    .replace(/\/$/, "");

  return studies.find((study) => {
    if (project.slug && project.slug === study.slug) return true;
    if (project.githubUrl && study.githubUrl === project.githubUrl) return true;
    if (
      normalizedLink &&
      study.productionUrl &&
      normalizedLink === study.productionUrl.toLowerCase().replace(/\/$/, "")
    ) {
      return true;
    }
    if (normalizedTitle === normalizeText(study.title)) return true;
    return study.matchAliases.some((alias) => {
      const normalizedAlias = normalizeText(alias);
      return (
        normalizedTitle === normalizedAlias ||
        normalizedTitle.includes(normalizedAlias) ||
        normalizedAlias.includes(normalizedTitle)
      );
    });
  });
}

export function getPortfolioCaseStudies(): PortfolioCaseStudy[] {
  return [
    {
      id: "case-tien-salon-demo",
      slug: "tien-salon-demo",
      title: "TIEN Salon AI — Reservation, QRIS & BM25 Consultation Platform",
      tagline:
        "Full-stack Next.js 16 + in-process Express 5 + PGlite + BM25 RAG consultation",
      category: "Full-Stack + AI Retrieval",
      description:
        "Platform reservasi salon, pembayaran QRIS dinamis EMVCo, RBAC admin dinamis, dan chatbot konsultasi berbasis Okapi BM25 yang dikonsolidasikan menjadi satu aplikasi Next.js siap deploy di Vercel.",
      techStack: [
        "Next.js 16",
        "React 19",
        "Express 5",
        "PostgreSQL (PGlite)",
        "Knex.js",
        "Okapi BM25",
        "Zod v4",
        "Biome",
      ],
      imagePath: "/project-preview-one.jpg",
      githubUrl: "https://github.com/matinrusydan/tien-salon-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_TIEN_SALON_URL),
      productionUrl: "https://tiensalon.my.id",
      matchAliases: ["tien salon", "tien-salon", "rag-salon", "multimodal-rag"],
      isFeatured: true,
      orderIndex: 1,
      problem:
        "Sistem produksi TIEN Salon memisahkan frontend Next.js, backend Express + PostgreSQL, dan layanan AI Python, sehingga sulit dicoba langsung oleh recruiter atau klien tanpa setup infrastruktur multi-service.",
      solution:
        "Mengonsolidasikan Express 5 API secara in-process melalui native node:http dispatch ke dalam Next.js Route Handlers dengan PostgreSQL in-memory (PGlite / knex-pglite) yang tetap menjalankan 7 migrasi Knex asli serta retrieval Okapi BM25 deterministik atas 6 dokumen Markdown RAG dan katalog layanan live.",
      architectureDiagram: `Browser (Next.js 16 App Router + React 19)
  └── /api/* Route Handlers (/api/chat, /api/demo/{login,reset}, /api/admin/*)
        └── In-Process Express 5 App (native node:http dispatch, tanpa port terpisah)
              ├── Knex.js + PGlite in-memory (atau opsional DEMO_DATABASE_URL)
              │     └── 7 Migrasi Skema Asli + Seed RBAC + 28 Transaksi Fiktif
              ├── Okapi BM25 + Ekspansi Sinonim (6 Dokumen RAG + Harga Layanan Live)
              └── Dynamic EMVCo QRIS Generator (CRC-16/CCITT-FALSE, NMID/PAN Nol)`,
      highlights: [
        "Konsolidasi arsitektur monorepo menjadi 1 aplikasi Next.js 16 tanpa mengorbankan validasi Zod, middleware Express, atau 7 migrasi PostgreSQL asli.",
        "Chatbot konsultasi BM25 membaca 6 dokumen Markdown basis pengetahuan yang dapat diedit dan di-reindex langsung dari panel /admin/knowledge.",
        "Agent Admin berbasis aturan dengan toolTrace live untuk ringkasan pemasukan, reservasi, dan layanan.",
        "Pembayaran QRIS EMVCo dinamis dengan kode unik 3 digit, tombol Simulasikan Pembayaran Berhasil, serta jalur verifikasi manual di /admin/payments.",
        "RBAC penuh untuk 3 peran (Super Admin, Staff operasional, Customer) dengan matriks menu per role yang terfilter di server.",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit bahwa situs adalah demo portofolio buatan Matin Rusydan, bukan sistem reservasi resmi TIEN Salon.",
        "QRIS memakai PAN & NMID nol (ID0000000000000) sehingga tidak dapat menerima transfer nyata.",
        "Kejujuran teknis: tanpa panggilan LLM/ChromaDB eksternal; analisis foto mengembalikan HTTP 503 sesuai profil RAG-only, webhook Telegram mengembalikan 404, dan penyimpanan Gemini API key diblokir.",
        "Akun demo bawaan diproteksi dari perubahan email/kata sandi/penghapusan, seluruh mutasi demo memvalidasi same-origin, serta noindex + robots.txt disallow aktif.",
      ],
      verifiedChecks: [
        "TypeScript (tsc --noEmit): 0 error",
        "Biome lint & format: 258 file diperiksa, 0 error",
        "Vitest unit test: 50/50 PASS (6 file)",
        "Next.js 16.5.2 production build & live deploy Vercel: 47 route terbangun bersih",
        "Verifikasi API live & E2E browser UI di Vercel: PASS (0 error 5xx/console)",
      ],
      demoCredentials: [
        {
          role: "Super Admin",
          email: "admin@demo.tiensalon.test",
          password: "DemoSalon2026!",
        },
        {
          role: "Staff",
          email: "staff@demo.tiensalon.test",
          password: "DemoSalon2026!",
        },
        {
          role: "Customer",
          email: "customer@demo.tiensalon.test",
          password: "DemoSalon2026!",
        },
      ],
    },
    {
      id: "case-personal-ai-workspace-demo",
      slug: "personal-ai-workspace-demo",
      title:
        "Personal AI Workspace — Productivity OS & SHA-256 AI Approval Gateway",
      tagline:
        "Next.js 16 Frontend Sandbox + 17-Root Mock BFF + Deterministic AI Approval Gate",
      category: "Full-Stack + AI Systems",
      description:
        "Workspace produktivitas terpadu (Kanban tugas, kalender dengan deteksi bentrok, meeting, reminder, workflow engine, dan backup SHA-256) dengan AI Approval Gateway yang mewajibkan verifikasi checksum SHA-256 sebelum mutasi.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
        "SHA-256 Approval Gate",
        "HMAC-SHA256 Session",
        "WCAG 2.2 AA Tokens",
        "Vitest",
      ],
      imagePath: "/project-preview-two.jpg",
      githubUrl: "https://github.com/matinrusydan/personal-ai-workspace-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_PAW_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_PAW_URL),
      matchAliases: ["personal ai workspace", "personal-ai-workspace"],
      isFeatured: true,
      orderIndex: 2,
      problem:
        "Agen AI yang dapat mengubah kalender, tugas, atau rapat berisiko menimbulkan mutasi tak diinginkan bila tidak dibatasi gerbang persetujuan kriptografis, sementara sistem produksi penuh memerlukan NestJS, PostgreSQL, Redis, iOS AlarmKit, dan kredensial OAuth.",
      solution:
        "Menghadirkan Frontend Sandbox lengkap dengan Mock BFF Adapter pada /api/[...path] (17 resource root) dan sesi cookie HttpOnly HMAC-SHA256 stateless agar seluruh alur—termasuk proposal AI ber-hash SHA-256, eksekusi workflow, validator plugin, dan verifikasi backup—dapat diuji langsung di browser.",
      architectureDiagram: `Browser (Next.js 16 App Router + WCAG 2.2 AA Theme Engine)
  ├── src/proxy.ts               -> Verifikasi cookie sesi HMAC-SHA256 43-karakter stateless
  ├── /api/demo/{login,reset}    -> Masuk 1-klik (lewati MFA) & Reset state sandbox
  └── /api/[...path]             -> Mock BFF Adapter (17 Resource Roots in-memory)
        ├── Parser Deterministik AI Proposal + Validasi Checksum SHA-256 (409 jika diubah)
        ├── Workflow Engine (eksekusi node task.create) & Plugin Sandbox Validator
        └── Append-Only Audit Log + Export/Verify Backup Snapshot SHA-256`,
      highlights: [
        "AI Assistant & Approval Gateway: perintah bahasa alami diubah menjadi proposal terstruktur ber-checksum SHA-256; menolak hash termodifikasi (HTTP 409) dan langsung mengeksekusi tugas/agenda/meeting saat disetujui.",
        "Workflow Engine & Plugin Sandbox Validator: jalankan workflow untuk membuat tugas nyata di Kanban dan uji pemblokiran izin berbahaya (shell:execute, filesystem:unrestricted, network:raw).",
        "Kalender dengan konversi zona waktu IANA akurat, deteksi bentrok jadwal real-time, serta dukungan aturan pengulangan RRULE.",
        "Theme Engine dengan validasi rasio kontras WCAG 2.2 AA (Default, Forest, Ocean, Custom) dan fitur Export & Verify Backup Snapshot SHA-256 nyata.",
        "Mendukung Masuk Demo 1-Klik sekaligus pengujian alur login manual 2 tahap (Password + TOTP simulasi).",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit bahwa seluruh jadwal, tugas, perangkat iOS AlarmKit, integrasi Google/Zoom/Telegram, dan audit log bersifat simulasi fiktif di memori.",
        "Tidak ada panggilan API LLM, OAuth Google/Zoom, atau Bot Telegram eksternal; tautan rapat memakai domain aman .example.test.",
        "Sesi demo menggunakan cookie HttpOnly bertanda tangan HMAC-SHA256 stateless dengan proteksi same-origin dan anti-indexing (noindex + robots.txt disallow).",
      ],
      verifiedChecks: [
        "TypeScript (tsc --noEmit): 0 error",
        "ESLint & Prettier check: 0 error, seluruh file terformat standar",
        "Vitest unit test: 75/75 PASS (13 file termasuk suite sandbox baru)",
        "Next.js 16.5.2 production build & live deploy Vercel: 15 route terbangun bersih",
        "Smoke test API 36/36 PASS & E2E browser UI live di Vercel: PASS (0 console/HTTP error)",
      ],
      demoCredentials: [
        {
          role: "Workspace Owner",
          email: "owner@demo.paw.test",
          password: "DemoWorkspace2026!",
          note: "TOTP simulasi: 123456 (atau pakai tombol Masuk Demo 1-Klik)",
        },
      ],
    },
    {
      id: "case-jokiintugas-demo",
      slug: "jokiintugas-demo",
      title:
        "jokiintugas — Order, QRIS Payment & Multi-Role Operations Platform",
      tagline:
        "Full-stack order lifecycle, EMVCo QRIS webhook simulation, and 4-role RBAC",
      category: "Full-Stack SaaS & Payments",
      description:
        "Platform manajemen pesanan jasa akademik/teknis lengkap dengan kalkulasi biaya, alur pembayaran QRIS berkode unik, simulasi webhook pembayaran, outbox notifikasi Telegram, dan panel operasional 4 peran.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS",
        "EMVCo QRIS",
        "RBAC (4 Roles)",
        "Vitest",
      ],
      imagePath: "/project-preview-three.jpg",
      githubUrl: "https://github.com/matinrusydan/jokiintugas-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_JOKIINTUGAS_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_JOKIINTUGAS_URL),
      productionUrl: "https://jokiintugas.com",
      matchAliases: ["jokiin tugas", "jokiintugas"],
      isFeatured: true,
      orderIndex: 3,
      problem:
        "Sistem produksi jokiintugas terhubung langsung dengan database pesanan nyata, Vercel Blob, webhook QRIS produksi, dan Bot Telegram operasional, sehingga tidak aman dibuka langsung sebagai demo publik.",
      solution:
        "Membangun store fallback in-memory pada globalThis dengan tombol Simulasikan Pembayaran Berhasil yang menjalankan pipeline webhook QRIS asli, outbox Telegram simulasi yang bisa diinspeksi di UI, lampiran berkas in-memory, dan login 1-klik untuk 4 peran RBAC.",
      architectureDiagram: `Browser (Next.js 16 App Router)
  ├── Halaman Publik: Order Form, Lacak Pesanan, Pembayaran QRIS (/pembayaran/[code])
  ├── Panel Admin RBAC: Superadmin · Operator · Keuangan · Pemesan
  └── Demo Runtime (NEXT_PUBLIC_DEMO_MODE !== 'false')
        ├── In-Memory Store (globalThis) + Seed Pesanan Fiktif + Reset Demo
        ├── POST /api/demo/simulate-payment -> Pipeline Webhook QRIS Asli
        └── Simulated Telegram Outbox & In-Memory Upload Adapter`,
      highlights: [
        "Alur pesanan penuh dari pengajuan pelanggan, pelacakan status, hingga verifikasi pembayaran dan pengelolaan operasional.",
        "Simulasi pembayaran QRIS menjalankan logika pencocokan nominal + kode unik pada pipeline webhook asli dengan PAN & NMID nol (ID0000000000000).",
        "RBAC ketat untuk 4 peran (Superadmin, Operator, Keuangan, Pemesan), dengan pemisahan menu RBAC khusus Superadmin.",
        "Panel kontrol demo mengambang dilengkapi inspektor outbox notifikasi Telegram simulasi dan tombol Reset Demo.",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit buatan Matin Rusydan (pemilik jokiintugas): bukan situs pemesanan resmi, tidak menerima pesanan atau pembayaran sungguhan.",
        "Seluruh data pelanggan, kontak WhatsApp, kredensial, dan payload QRIS disanitasi ke data fiktif (@demo.jokiintugas.test, NMID nol).",
        "Perubahan kata sandi akun demo diblokir, serta noindex + robots.txt disallow mencegah indeksasi mesin pencari.",
      ],
      verifiedChecks: [
        "TypeScript (tsc --noEmit) & ESLint: 0 error",
        "Vitest unit test: 47/47 PASS",
        "Next.js 16.5.2 production build & live deploy Vercel: PASS",
        "API smoke test & E2E browser UI live di Vercel: PASS (0 error 5xx/console)",
      ],
      demoCredentials: [
        {
          role: "Superadmin",
          email: "superadmin@demo.jokiintugas.test",
          password: "DemoJokiin2026!",
        },
        {
          role: "Operator",
          email: "operator@demo.jokiintugas.test",
          password: "DemoJokiin2026!",
        },
        {
          role: "Keuangan",
          email: "keuangan@demo.jokiintugas.test",
          password: "DemoJokiin2026!",
        },
        {
          role: "Pemesan",
          email: "pemesan@demo.jokiintugas.test",
          password: "DemoJokiin2026!",
        },
      ],
    },
    {
      id: "case-smart-library-demo",
      slug: "smart-library-demo",
      title: "Smart Library Web — Circulation, Fines & RBAC Management System",
      tagline:
        "Next.js 16 + in-memory PostgreSQL (PGlite) running real Knex migrations",
      category: "Full-Stack Web",
      description:
        "Sistem manajemen perpustakaan modern (katalog buku, anggota, peminjaman, pengembalian, kalkulasi denda keterlambatan, dan laporan) dengan database PostgreSQL in-memory PGlite dan RBAC Superadmin/Petugas.",
      techStack: [
        "Next.js 16",
        "React 19",
        "PostgreSQL (PGlite)",
        "Knex.js",
        "HMAC Session",
        "Tailwind CSS",
      ],
      imagePath: "/project-preview-one.jpg",
      githubUrl: "https://github.com/matinrusydan/smart-library-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_SMART_LIBRARY_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_SMART_LIBRARY_URL),
      matchAliases: ["smart library", "smart-library"],
      isFeatured: false,
      orderIndex: 4,
      problem:
        "Aplikasi perpustakaan produksi bergantung pada server PostgreSQL eksternal dan kredensial admin lokal, sehingga penguji membutuhkan instalasi database untuk mengevaluasi fitur sirkulasi dan denda.",
      solution:
        "Menggunakan knex-pglite + @electric-sql/pglite untuk menjalankan seluruh migrasi skema PostgreSQL asli di memori lengkap dengan data seed bertanggal relatif terhadap waktu Jakarta, sesi HMAC stateless, role switcher Superadmin/Petugas, dan tombol Reset Demo.",
      architectureDiagram: `Browser (Next.js 16 App Router)
  ├── Dashboard, Katalog Buku, Anggota, Peminjaman, Pengembalian, Laporan, Petugas
  └── Demo Runtime (In-Memory PGlite via knex-pglite)
        ├── Migrasi Knex Asli + Seed Data Fiktif Bertanggal Relatif (WIB)
        ├── Stateless HMAC Session Cookie + Role Switcher (Superadmin / Petugas)
        └── Guard Perubahan Password & Reset Demo 1-Klik`,
      highlights: [
        "Menjalankan migrasi dan query SQL Knex asli di atas PGlite tanpa memerlukan server PostgreSQL eksternal saat di-deploy ke Vercel.",
        "Kalkulasi jumlah peminjaman terlambat (overdue) secara akurat berdasarkan tanggal Jakarta (WIB).",
        "Login 1-klik dan peralihan cepat antara peran Superadmin dan Petugas dengan proteksi halaman /petugas berbasis peran.",
        "Seluruh mutasi sirkulasi (pinjam, kembali, tambah buku/anggota) berjalan nyata dan dapat dikembalikan ke kondisi awal via Reset Demo.",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit bahwa situs adalah demo portofolio buatan Matin Rusydan, bukan sistem perpustakaan resmi instansi mana pun.",
        "Seluruh data buku, anggota, dan petugas bersifat fiktif, perubahan kata sandi demo diblokir, dan metadata noindex aktif.",
      ],
      verifiedChecks: [
        "ESLint: 0 error",
        "Backend test suite (npm run test:backend): 31/31 PASS",
        "Next.js 16.5.2 production build & live deploy Vercel: PASS",
        "E2E browser UI live di Vercel (PGlite + Superadmin + /buku): PASS (0 error)",
      ],
      demoCredentials: [
        {
          role: "Superadmin",
          email: "superadmin@demo.smartlib.test",
          password: "DemoLib2026!",
        },
        {
          role: "Petugas",
          email: "petugas@demo.smartlib.test",
          password: "DemoLib2026!",
        },
      ],
    },
  ];
}

export function getCaseStudyBySlug(
  slug: string,
): PortfolioCaseStudy | undefined {
  return getPortfolioCaseStudies().find((item) => item.slug === slug);
}

export function caseStudyToDisplayProject(
  item: PortfolioCaseStudy,
): DisplayProject {
  return {
    id: item.id,
    slug: item.slug,
    title: item.title,
    description: item.description,
    techStack: item.techStack,
    imagePath: item.imagePath,
    projectLink: item.productionUrl,
    demoUrl: item.liveDemoUrl ?? undefined,
    githubUrl: item.githubUrl,
    category: item.category,
    isFeatured: item.isFeatured,
    orderIndex: item.orderIndex,
  };
}

/**
 * Enriches existing database projects with matching case-study slugs, live demo URLs,
 * and GitHub links without duplicating entries or overwriting existing production links/images.
 * Appends curated demo projects that do not yet exist in the database.
 */
export function mergeProjectsWithCatalog(
  dbProjects: DisplayProject[],
): DisplayProject[] {
  const studies = getPortfolioCaseStudies();
  if (!dbProjects || dbProjects.length === 0) {
    return studies.map(caseStudyToDisplayProject);
  }

  const matchedSlugs = new Set<string>();
  const enrichedDb = dbProjects.map((project) => {
    const match = findMatchingStudy(project, studies);
    if (!match) return project;
    matchedSlugs.add(match.slug);
    return {
      ...project,
      slug: project.slug ?? match.slug,
      demoUrl: project.demoUrl ?? match.liveDemoUrl ?? undefined,
      projectLink: project.projectLink || match.productionUrl || undefined,
      githubUrl: project.githubUrl ?? match.githubUrl,
      category: project.category ?? match.category,
      techStack: project.techStack?.length
        ? project.techStack
        : match.techStack,
    };
  });

  const extraCatalog = studies
    .filter((study) => !matchedSlugs.has(study.slug))
    .map(caseStudyToDisplayProject);

  return [...enrichedDb, ...extraCatalog];
}

/**
 * Enriches featured database projects for the homepage and fills remaining slots
 * from featured curated case studies if fewer than `limit` exist.
 */
export function mergeFeaturedProjects(
  dbFeatured: DisplayProject[],
  limit = 3,
): DisplayProject[] {
  const studies = getPortfolioCaseStudies();
  const matchedSlugs = new Set<string>();

  const enrichedDb = (dbFeatured ?? []).map((project) => {
    const match = findMatchingStudy(project, studies);
    if (!match) return project;
    matchedSlugs.add(match.slug);
    return {
      ...project,
      slug: project.slug ?? match.slug,
      demoUrl: project.demoUrl ?? match.liveDemoUrl ?? undefined,
      projectLink: project.projectLink || match.productionUrl || undefined,
      githubUrl: project.githubUrl ?? match.githubUrl,
      category: project.category ?? match.category,
      techStack: project.techStack?.length
        ? project.techStack
        : match.techStack,
    };
  });

  if (enrichedDb.length >= limit) {
    return enrichedDb.slice(0, limit);
  }

  const fallbackFeatured = studies
    .filter((study) => study.isFeatured && !matchedSlugs.has(study.slug))
    .map(caseStudyToDisplayProject);

  return [...enrichedDb, ...fallbackFeatured].slice(0, limit);
}
