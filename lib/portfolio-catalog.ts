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
  matchUrls?: string[];
  preferDemoOnly?: boolean;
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
  isActive?: boolean;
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

function resolveDemoUrl(
  value: string | undefined,
  fallbackUrl: string,
): string | null {
  if (value === undefined) return fallbackUrl;
  return cleanEnvUrl(value);
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function isPlaceholderImage(imagePath: string | null | undefined): boolean {
  const trimmed = imagePath?.trim();
  if (!trimmed) return true;
  const lower = trimmed.toLowerCase();
  return lower.includes("placeholder") || lower.includes("project-preview-");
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
    if (
      normalizedLink &&
      study.matchUrls?.some(
        (url) => normalizedLink === url.toLowerCase().replace(/\/$/, ""),
      )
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
      imagePath: "/demos/tien-salon-demo.png",
      githubUrl: "https://github.com/matinrusydan/tien-salon-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_TIEN_SALON_URL",
      liveDemoUrl: resolveDemoUrl(
        process.env.NEXT_PUBLIC_DEMO_TIEN_SALON_URL,
        "https://tien-salon-demo.vercel.app",
      ),
      matchUrls: ["https://tiensalon.my.id"],
      preferDemoOnly: true,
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
      imagePath: "/demos/personal-ai-workspace-demo.png",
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
      imagePath: "/demos/jokiintugas-demo.png",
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
      imagePath: "/demos/smart-library-demo.png",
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
    {
      id: "case-smart-parking-iot-demo",
      slug: "smart-parking-iot-demo",
      title:
        "Smart Parking IoT — ESP32 Digital Twin & Dual MAX7219 Telemetry Dashboard",
      tagline:
        "Next.js 16 IoT Digital Twin porting exact C++ ultrasonic sensor-fusion & MQTT telemetry",
      category: "IoT & Full-Stack Telemetry",
      description:
        "Simulasi Digital Twin penuh dari prototipe sistem parkir otomatis berbasis ESP32, 8 sensor ultrasonik HC-SR04 (Zona A & B), panel MAX7219 LED matrix, log MQTT, dan pengujian white-box yang dapat dijalankan langsung di browser pada Vercel.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "ESP32 C++ Logic Port",
        "MAX7219 Simulator",
        "MQTT Telemetry",
        "Recharts",
        "Vitest",
      ],
      imagePath: "/demos/smart-parking-iot-demo.png",
      githubUrl: "https://github.com/matinrusydan/smart-parking-iot-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_SMART_PARKING_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_SMART_PARKING_URL),
      matchAliases: [
        "parkir otomatis",
        "smart parking",
        "sistem parkir",
        "smart-parking",
      ],
      isFeatured: false,
      orderIndex: 5,
      problem:
        "Sistem produksi Smart Parking IoT bergantung pada perangkat keras ESP32/Wokwi, broker MQTT aktif, serta backend Express + PostgreSQL lokal, sehingga sulit didemonstrasikan secara interaktif kepada recruiter maupun klien tanpa perangkat fisik.",
      solution:
        "Membangun IoT Digital Twin penuh di Next.js 16 dengan port persis algoritma sensor-fusion C++ (histeresis jarak, debounce, anomali sensor), simulator panel LED MAX7219 2 lantai, sandbox relasional 4 tabel in-memory, penampil kode firmware read-only (main.cpp, diagram.json, schema.sql), dan tombol Reset Demo.",
      architectureDiagram: `Browser (Next.js 16 IoT Dashboard + MAX7219 Dual-Floor LED Simulator)
  ├── src/proxy.ts                     -> Proteksi sesi HMAC-SHA256 HttpOnly (Admin / Operator)
  ├── /api/simulator/trigger           -> Simulasi mobil masuk/keluar & override jarak HC-SR04 (cm)
  ├── /api/{slots,events,sessions,dashboard/*,testing/*}
  │     ├── src/lib/sensor-fusion.ts   -> Port deterministik logika ESP32 C++ (threshold + anomali)
  │     └── src/lib/parking-store.ts   -> Sandbox 4 tabel (parking_slots, logs, sessions, mqtt_events)
  └── Read-Only Firmware Inspector     -> firmware/main.cpp, diagram.json, schema.sql`,
      highlights: [
        "Port langsung logika sensor-fusion HC-SR04 dari firmware ESP32 C++ ke TypeScript lengkap dengan deteksi okupansi, durasi parkir, dan anomali sensor.",
        "Simulator visual 2 panel LED Matrix MAX7219 (Lantai 1 Zona A & Lantai 2 Zona B) yang bereaksi real-time terhadap aksi masuk/keluar kendaraan.",
        "Manual Sensor Override berbasis slider jarak (cm) untuk menguji batas ambang deteksi dan status slot A1–B4.",
        "Panel white-box testing (System Flow, MQTT Status, DB Status) serta penampil kode firmware asli read-only tanpa menyentuh perangkat keras produksi.",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit bahwa situs adalah Mode Simulasi Portfolio Digital Twin buatan Matin Rusydan, bukan monitoring gedung parkir resmi.",
        "Tidak ada koneksi ke broker MQTT eksternal atau database produksi; autentikasi memakai cookie HMAC-SHA256 stateless dan robots.txt disallow + noindex.",
      ],
      verifiedChecks: [
        "Prettier check, ESLint & TypeScript (tsc --noEmit): 0 error",
        "Vitest unit test: 6/6 PASS (sensor-fusion & state transitions)",
        "Next.js 16.5.2 production build & live deploy Vercel: 19 route terbangun bersih",
        "Verifikasi API live & E2E browser UI di Vercel (simulasi masuk/keluar + Reset Demo): PASS (0 console/HTTP error)",
      ],
      demoCredentials: [
        {
          role: "Admin Operasional",
          email: "admin@demo.smartparking.test",
          password: "DemoParking2026!",
        },
        {
          role: "Operator Monitoring",
          email: "operator@demo.smartparking.test",
          password: "DemoParking2026!",
        },
      ],
    },
    {
      id: "case-thread-of-hope-demo",
      slug: "thread-of-hope-demo",
      title:
        "Thread of Hope — Peer Support Story, E-Book & Moderation Community Platform",
      tagline:
        "Next.js 16 community sanctuary with HMAC-signed admin moderation and sanitized sandbox",
      category: "Full-Stack Community",
      description:
        "Platform ruang aman berbagi cerita sebaya (curhat anonim dengan antrean moderasi), katalog e-book psikologi populer, galeri kegiatan, pendaftaran komunitas, dan panel moderasi admin yang disanitasi untuk demo Vercel.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "Tailwind CSS v4",
        "Zod",
        "HMAC-SHA256 Auth",
        "Vitest",
      ],
      imagePath: "/demos/thread-of-hope-demo.png",
      githubUrl: "https://github.com/matinrusydan/thread-of-hope-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_THREAD_OF_HOPE_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_THREAD_OF_HOPE_URL),
      productionUrl: "https://thread-of-hope-five.vercel.app",
      matchAliases: ["thread of hope", "thread-of-hope"],
      isFeatured: false,
      orderIndex: 6,
      problem:
        "Versi awal aplikasi menyimpan kontak pribadi, endpoint debug/migrasi database terbuka, dan cookie sesi admin tanpa tanda tangan kriptografis, sehingga tidak aman dipublikasikan langsung sebagai demo portofolio.",
      solution:
        "Membangun ulang lingkungan simulasi bersih di Next.js 16 tanpa endpoint debug/setup-db, memperbaiki keamanan sesi admin menggunakan cookie HttpOnly bertanda tangan HMAC-SHA256 melalui src/proxy.ts, serta menyusun sandbox in-memory untuk alur kirim curhat -> moderasi -> terbit.",
      architectureDiagram: `Browser (Next.js 16 App Router · Public Sanctuary + Admin Moderation)
  ├── Halaman Publik: Beranda Curhat (/), Tentang (/tentang), E-Book (/ebook), Komunitas (/komunitas), Galeri (/galeri)
  ├── src/proxy.ts + /api/demo/login  -> Sesi Admin bertanda tangan HMAC-SHA256 (perbaikan cookie tak bertanda tangan)
  └── /api/{curhat,ebooks,events,community}/*
        └── src/lib/hope-store.ts     -> Sandbox in-memory (Cerita, Like, Komentar, E-Book, Event, Anggota + Reset Demo)`,
      highlights: [
        "Alur penuh curhat anonim: pengunjung mengirim cerita -> masuk antrean moderasi -> Admin Moderator menyetujui 1-klik -> cerita langsung terbit di beranda.",
        "Interaksi dukungan (like) dan balasan sebaya real-time, pencarian & filter kategori E-Book, serta formulir pendaftaran anggota komunitas.",
        "Perbaikan keamanan signifikan: mengganti cookie sesi mentah dengan token HMAC-SHA256 HttpOnly dan menghapus seluruh route debug/setup-db.",
        "Kontrol demo mengambang untuk masuk 1-Klik Admin Moderator dan mengembalikan sandbox lewat Reset Demo.",
      ],
      securityAndSimulation: [
        "Disclaimer eksplisit bahwa situs adalah demo portofolio buatan Matin Rusydan, bukan layanan konseling atau kontak komunitas resmi.",
        "Seluruh cerita, nama anggota, kontak email/media sosial, dan acara bersifat 100% fiktif (0 PII, 0 nomor pribadi), dilengkapi noindex + robots.txt disallow.",
      ],
      verifiedChecks: [
        "Prettier check, ESLint & TypeScript (tsc --noEmit): 0 error",
        "Vitest unit test: 4/4 PASS (alur moderasi curhat, like, komentar, anggota)",
        "Next.js 16.5.2 production build & live deploy Vercel: 24 route terbangun bersih",
        "Verifikasi API live & E2E browser UI di Vercel (curhat -> approve admin -> Reset Demo): PASS",
      ],
      demoCredentials: [
        {
          role: "Admin Moderator",
          email: "moderator@demo.threadofhope.test",
          password: "DemoHope2026!",
        },
      ],
    },
    {
      id: "case-e-raport-digital-demo",
      slug: "e-raport-digital-demo",
      title:
        "E-Raport Pesantren Nusantara — Academic & Native PDF/Excel Report System (White-Label)",
      tagline:
        "White-label Next.js 16 academic platform with Vercel-native pdf-lib & exceljs export",
      category: "Full-Stack EdTech (White-Label)",
      description:
        "Adaptasi white-label penuh dari sistem manajemen akademik & raport pesantren (master santri/ustadz/kitab/kurikulum, nilai ujian 0–10, hafalan, kehadiran, sikap, promosi kelas, surat keluar, dan audit log) dengan export PDF (pdf-lib) & Excel (exceljs) tanpa LibreOffice.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "pdf-lib (Native PDF)",
        "ExcelJS (.xlsx)",
        "Recharts",
        "Zod",
        "Vitest",
      ],
      imagePath: "/demos/e-raport-digital-demo.png",
      githubUrl: "https://github.com/matinrusydan/e-raport-digital-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_ERAPORT_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_ERAPORT_URL),
      matchAliases: ["e raport", "e-raport", "raport digital"],
      isFeatured: true,
      orderIndex: 7,
      problem:
        "Sistem produksi E-Raport menggunakan konversi dokumen berbasis biner LibreOffice (tidak berjalan di Vercel Serverless Lambda) serta menyimpan data santri, template DOCX, dan gambar tanda tangan pejabat instansi nyata.",
      solution:
        "Melakukan white-label menyeluruh menjadi Pesantren Nusantara dengan data 100% fiktif dan tanda tangan SVG sintetis, mengganti pipeline LibreOffice dengan generator PDF A4 natif pdf-lib + rekap multi-sheet exceljs, serta memperbaiki bug ketidakkonsistenan kunci predikat pada calculateAveragePredikat.",
      architectureDiagram: `Browser (Next.js 16 App Router · Dashboard, Master Data, Penilaian, Raport, Operasional)
  ├── src/proxy.ts + HMAC-SHA256      -> Autentikasi 2 peran (Admin Akademik & Developer Inspector)
  ├── src/lib/raport-calc.ts          -> Predikat 0–10 & 0–100 (fix calculateAveragePredikat), Masehi -> Hijriah
  ├── src/lib/raport-store.ts         -> Sandbox relasional lengkap (Santri, Kelas, Kitab, Kurikulum, Promosi, AuditLog)
  └── Vercel-Native Document Engine
        ├── GET /api/raport/[id]/pdf      -> Generator Raport PDF A4 murni JS via pdf-lib (0 biner native)
        └── GET /api/raport/export-excel  -> Rekap Nilai & Status Kesiapan multi-sheet via exceljs`,
      highlights: [
        "Export langsung file Raport PDF A4 resmi (pdf-lib) dan Rekap Excel multi-sheet (exceljs) di Vercel Serverless tanpa biner LibreOffice.",
        "Input penilaian terpadu real-time: Nilai Ujian (0–10 + auto-predikat), Hafalan Kitab/Qur'an, Kehadiran (Sakit/Izin/Alpha), Sikap Spiritual & Sosial (0–100), serta Catatan Wali Kelas.",
        "Kalkulasi otomatis konversi tahun ajaran Masehi ke Hijriah (1446/1447 H.), status kesiapan raport (Siap/Parsial), dan peringkat kelas.",
        "Operasional lengkap: Promosi kenaikan kelas batch dengan LogPromosi, penerbitan Surat Keluar, tanda tangan SVG fiktif, dan AuditLog.",
      ],
      securityAndSimulation: [
        "White-label penuh (Pesantren Nusantara): 0 penyebutan nama instansi pendidikan asli, 0 penyalinan berkas tanda tangan PNG atau template DOCX produksi.",
        "Disclaimer portofolio tampil jelas di header, halaman login, dan footer dokumen PDF/Excel; noindex + robots.txt disallow aktif.",
      ],
      verifiedChecks: [
        "Prettier check, ESLint (0 error) & TypeScript (tsc --noEmit): 0 error",
        "Vitest unit test: 3/3 PASS (termasuk validasi bug fix predikat & magic bytes %PDF / PK XLSX)",
        "Next.js 16.5.2 production build & live deploy Vercel: 23 route terbangun bersih",
        "Verifikasi live PDF (%PDF 200), Excel (PK 200), audit white-label (0 hit instansi asli), & E2E browser UI: PASS",
      ],
      demoCredentials: [
        {
          role: "Admin Akademik",
          email: "admin@demo.eraport-nusantara.test",
          password: "DemoRaport2026!",
        },
        {
          role: "Developer Inspector",
          email: "developer@demo.eraport-nusantara.test",
          password: "DemoRaport2026!",
        },
      ],
    },
    {
      id: "case-e-voting-school-demo",
      slug: "e-voting-school-demo",
      title:
        "E-Voting SMP Nusantara 01 — Atomic OSIS/MPK Election & Quick Count System (White-Label)",
      tagline:
        "White-label Next.js 16 4-role RBAC school e-voting with atomic anti-double-vote & PDF/Excel reports",
      category: "Full-Stack Civic Tech (White-Label)",
      description:
        "Adaptasi white-label sistem pemilihan Ketua & Wakil Ketua OSIS/MPK dengan 4 peran RBAC (Siswa, Guru, Panitia, Admin), bilik suara atomik anti-suara-ganda (HTTP 409), Quick Count Recharts real-time, kontrol buka/tutup pemilihan, serta export Berita Acara PDF & DPT Excel.",
      techStack: [
        "Next.js 16",
        "React 19",
        "TypeScript",
        "pdf-lib (Berita Acara PDF)",
        "ExcelJS (.xlsx)",
        "Recharts",
        "4-Role RBAC",
        "Vitest",
      ],
      imagePath: "/demos/e-voting-school-demo.png",
      githubUrl: "https://github.com/matinrusydan/e-voting-school-demo",
      liveDemoEnvKey: "NEXT_PUBLIC_DEMO_EVOTING_URL",
      liveDemoUrl: cleanEnvUrl(process.env.NEXT_PUBLIC_DEMO_EVOTING_URL),
      matchAliases: ["e voting", "e-voting", "voting osis", "voting online"],
      isFeatured: false,
      orderIndex: 8,
      problem:
        "Versi produksi aplikasi memakai identitas dan logo sekolah nyata, mengirim suara OSIS & MPK lewat dua request terpisah (berisiko setengah tersimpan), serta memiliki bug mutasi sort array dan setState saat render di halaman Quick Count.",
      solution:
        "Mengadaptasi secara white-label menjadi SMP Nusantara 01 dengan lambang & ilustrasi paslon SVG sintetis, menyatukan pencoblosan menjadi endpoint atomik POST /api/votes dengan proteksi HTTP 409 anti-suara-ganda, memperbaiki bug render React Quick Count, dan menyajikan export Berita Acara PDF + DPT PDF + Rekap Excel langsung di Vercel.",
      architectureDiagram: `Browser (Next.js 16 App Router · Bilik Suara /vote, Quick Count /quick-count, Panel Admin /admin)
  ├── src/proxy.ts + HMAC-SHA256      -> 4-Role RBAC (Siswa, Guru, Panitia/Committee, Admin)
  ├── POST /api/votes                 -> Transaksi atomik OSIS + MPK (409 Conflict jika suara ganda, 403 jika ditutup)
  ├── /api/admin/{voting-control,candidates,voters}
  │     └── src/lib/voting-store.ts   -> Sandbox 4 entitas (User, Periode, Candidate, Vote) + Reset Hak Suara
  └── /api/reports/{quick-count-pdf,voters-pdf,export-excel} -> pdf-lib & exceljs (Vercel Serverless)`,
      highlights: [
        "Bilik suara interaktif OSIS & MPK lengkap dengan modal Visi & Misi, tombol navigasi mengambang cerdas, modal konfirmasi akhir, dan bukti nomor suara.",
        "Perbaikan kritis: pengiriman suara atomik anti-half-vote dengan validasi ketat 1 pemilih = 1 suara per jenis pemilihan (HTTP 409 Conflict pada percobaan ganda).",
        "Quick Count real-time berbasis Recharts (BarChart & PieChart), filter periode aktif/arsip, serta tombol unduh Berita Acara PDF, Daftar Pemilih PDF, dan Excel (.xlsx).",
        "Panel kontrol Admin untuk buka/tutup bilik suara secara langsung, CRUD pasangan calon, tambah pemilih DPT, dan reset hak suara untuk pengujian berulang.",
      ],
      securityAndSimulation: [
        "White-label penuh (SMP Nusantara 01): 0 penyebutan nama sekolah asli dan 0 penyalinan logo atau foto kandidat nyata.",
        "Role switcher 1-klik untuk 4 peran (Siswa, Guru, Panitia, Admin), proteksi same-origin, dan anti-indexing (noindex + robots.txt disallow).",
      ],
      verifiedChecks: [
        "Prettier check, ESLint (0 error / 0 warning) & TypeScript (tsc --noEmit): 0 error",
        "Vitest unit test: 3/3 PASS (atomik OSIS+MPK, 409 double-vote guard, 403 closed booth, %PDF & PK XLSX)",
        "Next.js 16.5.2 production build & live deploy Vercel: 21 route terbangun bersih",
        "Verifikasi live API (201 vote -> 409 double-vote -> 200 PDF/XLSX), audit white-label (0 hit sekolah asli), & E2E browser UI: PASS (0 console/HTTP error)",
      ],
      demoCredentials: [
        {
          role: "Siswa / Pemilih",
          email: "siswa_demo",
          password: "DemoVote2026!",
          note: "Belum memilih — langsung uji bilik suara OSIS & MPK",
        },
        {
          role: "Guru / Pemilih",
          email: "guru_demo",
          password: "DemoVote2026!",
        },
        {
          role: "Panitia (Committee)",
          email: "panitia_demo",
          password: "DemoVote2026!",
        },
        {
          role: "Admin Sistem",
          email: "admin_demo",
          password: "DemoVote2026!",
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
  const enrichedDb: DisplayProject[] = [];

  for (const project of dbProjects) {
    const match = findMatchingStudy(project, studies);
    if (match) {
      matchedSlugs.add(match.slug);
    }

    if (project.isActive === false) {
      continue;
    }

    if (!match) {
      enrichedDb.push(project);
      continue;
    }

    enrichedDb.push({
      ...project,
      slug: project.slug ?? match.slug,
      imagePath: isPlaceholderImage(project.imagePath)
        ? match.imagePath
        : project.imagePath,
      demoUrl: project.demoUrl ?? match.liveDemoUrl ?? undefined,
      projectLink: match.preferDemoOnly
        ? (match.liveDemoUrl ?? undefined)
        : project.projectLink || match.productionUrl || undefined,
      githubUrl: project.githubUrl ?? match.githubUrl,
      category: project.category ?? match.category,
      techStack: project.techStack?.length
        ? project.techStack
        : match.techStack,
    });
  }

  const extraCatalog = studies
    .filter((study) => !matchedSlugs.has(study.slug))
    .map(caseStudyToDisplayProject);

  return [...enrichedDb, ...extraCatalog];
}

/**
 * Enriches featured database projects for the homepage and fills remaining slots
 * from featured curated case studies if fewer than `limit` exist.
 * Inactive DB projects (`isActive === false`) are excluded and also suppress their matching catalog fallback.
 */
export function mergeFeaturedProjects(
  dbFeatured: DisplayProject[],
  limit = 3,
): DisplayProject[] {
  const studies = getPortfolioCaseStudies();
  const matchedSlugs = new Set<string>();
  const enrichedDb: DisplayProject[] = [];

  for (const project of dbFeatured ?? []) {
    const match = findMatchingStudy(project, studies);
    if (match) {
      matchedSlugs.add(match.slug);
    }

    if (project.isActive === false || !project.isFeatured) {
      continue;
    }

    if (!match) {
      enrichedDb.push(project);
      continue;
    }

    enrichedDb.push({
      ...project,
      slug: project.slug ?? match.slug,
      imagePath: isPlaceholderImage(project.imagePath)
        ? match.imagePath
        : project.imagePath,
      demoUrl: project.demoUrl ?? match.liveDemoUrl ?? undefined,
      projectLink: match.preferDemoOnly
        ? (match.liveDemoUrl ?? undefined)
        : project.projectLink || match.productionUrl || undefined,
      githubUrl: project.githubUrl ?? match.githubUrl,
      category: project.category ?? match.category,
      techStack: project.techStack?.length
        ? project.techStack
        : match.techStack,
    });
  }

  if (enrichedDb.length >= limit) {
    return enrichedDb.slice(0, limit);
  }

  const fallbackFeatured = studies
    .filter((study) => study.isFeatured && !matchedSlugs.has(study.slug))
    .map(caseStudyToDisplayProject);

  return [...enrichedDb, ...fallbackFeatured].slice(0, limit);
}
