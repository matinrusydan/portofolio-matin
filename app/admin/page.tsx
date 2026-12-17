import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";
import { getSiteSettings, DEFAULT_SITE_SETTINGS } from "@/lib/site-settings";
import { StatsCard } from "@/components/admin/StatsCard";
import { DashboardChart } from "@/components/admin/DashboardChart";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Activity,
  ArrowRight,
  Award,
  CheckCircle2,
  FolderOpen,
  Mail,
  MailWarning,
  Settings2,
} from "lucide-react";

// Menonaktifkan static caching agar data dashboard selalu up-to-date di production
export const dynamic = "force-dynamic";

async function getStats() {
  try {
    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      projectGroups,
      certificateGroups,
      messageStatusGroups,
      messagesLast30Days,
      recentMessages,
      recentProjects,
      settings,
    ] = await Promise.all([
      prisma.project.groupBy({
        by: ["isFeatured"],
        _count: { _all: true },
      }),
      prisma.certificate.groupBy({
        by: ["isFeatured"],
        _count: { _all: true },
      }),
      prisma.contactMessage.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.contactMessage.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true },
      }),
      prisma.contactMessage.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.project.findMany({
        take: 4,
        orderBy: { updatedAt: "desc" },
        select: { id: true, title: true, isFeatured: true, updatedAt: true },
      }),
      getSiteSettings(),
    ]);

    const projectCount = projectGroups.reduce(
      (sum, group) => sum + group._count._all,
      0,
    );
    const featuredProjects =
      projectGroups.find((group) => group.isFeatured)?._count._all ?? 0;

    const certificateCount = certificateGroups.reduce(
      (sum, group) => sum + group._count._all,
      0,
    );
    const featuredCerts =
      certificateGroups.find((group) => group.isFeatured)?._count._all ?? 0;

    const statusCounts: Record<string, number> = {};
    let messageCount = 0;
    for (const group of messageStatusGroups) {
      statusCounts[group.status] = group._count._all;
      messageCount += group._count._all;
    }

    const unreadMessages = statusCounts.PENDING ?? 0;
    const readMessages = statusCounts.READ ?? 0;
    const repliedMessages = statusCounts.REPLIED ?? 0;
    const archivedMessages = statusCounts.ARCHIVED ?? 0;

    let thisWeekMessages = 0;
    let lastWeekMessages = 0;
    const dayCounts = new Map<string, number>();

    for (const msg of messagesLast30Days) {
      const createdAt = msg.createdAt;
      if (createdAt >= sevenDaysAgo) {
        thisWeekMessages += 1;
      } else if (createdAt >= fourteenDaysAgo) {
        lastWeekMessages += 1;
      }
      const key = createdAt.toDateString();
      dayCounts.set(key, (dayCounts.get(key) ?? 0) + 1);
    }

    // Hitung persentase tren pesan
    let messageTrend = "Tidak ada aktivitas baru";
    if (lastWeekMessages > 0) {
      const diff = thisWeekMessages - lastWeekMessages;
      const percentage = Math.round((diff / lastWeekMessages) * 100);
      messageTrend = `${percentage >= 0 ? "+" : ""}${percentage}% dibanding minggu lalu`;
    } else if (thisWeekMessages > 0) {
      messageTrend = `+${thisWeekMessages} pesan minggu ini`;
    }

    // Kelompokkan data pesan untuk grafik 7 hari terakhir
    const chartData7Days = Array.from({ length: 7 }).map((_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (6 - i));
      const dateStr = date.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
      });
      return {
        name: dateStr,
        Pesan: dayCounts.get(date.toDateString()) ?? 0,
      };
    });

    // Kelompokkan data pesan untuk grafik 30 hari terakhir
    const chartData30Days = Array.from({ length: 30 }).map((_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - (29 - i));
      const dateStr = date.toLocaleDateString("id-ID", {
        month: "short",
        day: "numeric",
      });
      return {
        name: dateStr,
        Pesan: dayCounts.get(date.toDateString()) ?? 0,
      };
    });

    return {
      projects: projectCount,
      featuredProjects,
      certificates: certificateCount,
      featuredCerts,
      messages: messageCount,
      unreadMessages,
      readMessages,
      repliedMessages,
      archivedMessages,
      messageTrend,
      chartData7Days,
      chartData30Days,
      recentMessages,
      recentProjects,
      settings,
    };
  } catch (error) {
    console.error("Database connection error:", error);
    return {
      projects: 0,
      featuredProjects: 0,
      certificates: 0,
      featuredCerts: 0,
      messages: 0,
      unreadMessages: 0,
      readMessages: 0,
      repliedMessages: 0,
      archivedMessages: 0,
      messageTrend: "Koneksi database gagal",
      chartData7Days: [],
      chartData30Days: [],
      recentMessages: [],
      recentProjects: [],
      settings: {
        id: "portfolio",
        ...DEFAULT_SITE_SETTINGS,
        createdAt: null,
        updatedAt: null,
      },
    };
  }
}

export default async function AdminDashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (!(await verifyAdminSessionToken(token))) {
    redirect("/admin/login");
  }

  const stats = await getStats();
  const replyRate =
    stats.messages === 0
      ? 0
      : Math.round((stats.repliedMessages / stats.messages) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground">
            Pantau konten, inbox, dan status operasional portfolio Anda.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/admin/settings">
            <Settings2 className="mr-2 h-4 w-4" />
            Kelola Settings
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-6">
        <StatsCard
          title="Total Proyek"
          value={stats.projects}
          icon={FolderOpen}
          trend={`${stats.featuredProjects} proyek unggulan`}
        />
        <StatsCard
          title="Sertifikat"
          value={stats.certificates}
          icon={Award}
          trend={`${stats.featuredCerts} sertifikat unggulan`}
        />
        <StatsCard
          title="Total Pesan"
          value={stats.messages}
          icon={Mail}
          trend={stats.messageTrend}
        />
        <StatsCard
          title="Pesan Belum Dibaca"
          value={stats.unreadMessages}
          icon={MailWarning}
          trend={
            stats.unreadMessages > 0 ? "Perlu tindakan" : "Semua pesan dibaca"
          }
        />
        <StatsCard
          title="Sudah Dibalas"
          value={stats.repliedMessages}
          icon={CheckCircle2}
          trend={`${replyRate}% dari seluruh pesan`}
        />
        <StatsCard
          title="Status Situs"
          value={stats.settings.maintenanceMode ? "Maintenance" : "Online"}
          icon={Activity}
          trend={
            stats.settings.contactFormEnabled
              ? "Form kontak aktif"
              : "Form kontak ditutup"
          }
        />
      </div>

      {/* Analytics Graph Section */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
        <DashboardChart
          data7Days={stats.chartData7Days}
          data30Days={stats.chartData30Days}
        />
        <Card>
          <CardHeader>
            <CardTitle>Inbox Workflow</CardTitle>
            <CardDescription>Distribusi status seluruh pesan.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <WorkflowRow
              label="Menunggu dibaca"
              value={stats.unreadMessages}
              tone="bg-yellow-500"
              total={stats.messages}
            />
            <WorkflowRow
              label="Sudah dibaca"
              value={stats.readMessages}
              tone="bg-blue-500"
              total={stats.messages}
            />
            <WorkflowRow
              label="Sudah dibalas"
              value={stats.repliedMessages}
              tone="bg-green-500"
              total={stats.messages}
            />
            <WorkflowRow
              label="Diarsipkan"
              value={stats.archivedMessages}
              tone="bg-slate-500"
              total={stats.messages}
            />
            <Button asChild className="w-full" variant="outline">
              <Link href="/admin/messages">
                Buka inbox
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-2">
              <CardTitle>Pesan Terbaru</CardTitle>
              <CardDescription>
                Aktivitas kontak terbaru yang membutuhkan tinjauan.
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/messages">Semua</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {stats.recentMessages.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Belum ada pesan masuk.
              </p>
            ) : (
              stats.recentMessages.map((message) => (
                <div
                  key={message.id}
                  className="flex items-center justify-between gap-4 rounded-lg border p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">
                      {message.name}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {message.email}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <MessageStatus status={message.status} />
                    <span className="text-xs text-muted-foreground">
                      {message.createdAt.toLocaleDateString("id-ID")}
                    </span>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div className="space-y-2">
              <CardTitle>Konten & Konfigurasi</CardTitle>
              <CardDescription>
                Proyek terakhir diperbarui dan fitur homepage.
              </CardDescription>
            </div>
            <Button asChild size="sm" variant="ghost">
              <Link href="/admin/projects">Proyek</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-3 gap-2">
              <FeatureState
                label="Kontak"
                enabled={stats.settings.contactFormEnabled}
              />
              <FeatureState
                label="Sertifikat"
                enabled={stats.settings.showCertificatesSection}
              />
              <FeatureState
                label="GitHub"
                enabled={stats.settings.showGithubSection}
              />
            </div>
            <div className="space-y-3 border-t pt-4">
              {stats.recentProjects.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada proyek tersimpan.
                </p>
              ) : (
                stats.recentProjects.map((project) => (
                  <div
                    key={project.id}
                    className="flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">
                        {project.title}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Diperbarui{" "}
                        {project.updatedAt.toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    {project.isFeatured && (
                      <Badge variant="secondary">Featured</Badge>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function WorkflowRow({
  label,
  value,
  tone,
  total,
}: {
  label: string;
  value: number;
  tone: string;
  total: number;
}) {
  const width = total === 0 ? 0 : Math.round((value / total) * 100);

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function FeatureState({ label, enabled }: { label: string; enabled: boolean }) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p
        className={`mt-1 text-sm font-medium ${enabled ? "text-green-600" : "text-muted-foreground"}`}
      >
        {enabled ? "Aktif" : "Off"}
      </p>
    </div>
  );
}

function MessageStatus({
  status,
}: {
  status: "PENDING" | "READ" | "REPLIED" | "ARCHIVED";
}) {
  const variants = {
    PENDING: { label: "Pending", variant: "outline" as const },
    READ: { label: "Read", variant: "secondary" as const },
    REPLIED: { label: "Replied", variant: "default" as const },
    ARCHIVED: { label: "Archived", variant: "outline" as const },
  };

  const item = variants[status];
  return <Badge variant={item.variant}>{item.label}</Badge>;
}
