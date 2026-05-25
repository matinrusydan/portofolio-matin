import { Suspense } from 'react'
import { prisma } from '@/lib/prisma'
import { StatsCard } from '@/components/admin/StatsCard'
import { DashboardChart } from '@/components/admin/DashboardChart'
import { FolderOpen, Award, Mail, MailWarning } from 'lucide-react'

// Menonaktifkan static caching agar data dashboard selalu up-to-date di production
export const dynamic = 'force-dynamic'

async function getStats() {
  try {
    const now = new Date()
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const [
      projectCount,
      featuredProjects,
      certificateCount,
      featuredCerts,
      messageCount,
      unreadMessages,
      thisWeekMessages,
      lastWeekMessages,
      messagesLast30Days
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { isFeatured: true } }),
      prisma.certificate.count(),
      prisma.certificate.count({ where: { isFeatured: true } }),
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'PENDING' } }),
      prisma.contactMessage.count({ where: { createdAt: { gte: sevenDaysAgo } } }),
      prisma.contactMessage.count({
        where: {
          createdAt: {
            gte: fourteenDaysAgo,
            lt: sevenDaysAgo
          }
        }
      }),
      prisma.contactMessage.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { createdAt: true }
      })
    ])

    // Hitung persentase tren pesan
    let messageTrend = 'Tidak ada aktivitas baru'
    if (lastWeekMessages > 0) {
      const diff = thisWeekMessages - lastWeekMessages
      const percentage = Math.round((diff / lastWeekMessages) * 100)
      messageTrend = `${percentage >= 0 ? '+' : ''}${percentage}% dibanding minggu lalu`
    } else if (thisWeekMessages > 0) {
      messageTrend = `+${thisWeekMessages} pesan minggu ini`
    }

    // Kelompokkan data pesan untuk grafik 7 hari terakhir
    const chartData7Days = Array.from({ length: 7 }).map((_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (6 - i))
      const dateStr = date.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric' })
      
      const count = messagesLast30Days.filter(msg => {
        const msgDate = new Date(msg.createdAt)
        return msgDate.toDateString() === date.toDateString()
      }).length

      return {
        name: dateStr,
        Pesan: count
      }
    })

    // Kelompokkan data pesan untuk grafik 30 hari terakhir
    const chartData30Days = Array.from({ length: 30 }).map((_, i) => {
      const date = new Date()
      date.setDate(date.getDate() - (29 - i))
      const dateStr = date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
      
      const count = messagesLast30Days.filter(msg => {
        const msgDate = new Date(msg.createdAt)
        return msgDate.toDateString() === date.toDateString()
      }).length

      return {
        name: dateStr,
        Pesan: count
      }
    })

    return {
      projects: projectCount,
      featuredProjects,
      certificates: certificateCount,
      featuredCerts,
      messages: messageCount,
      unreadMessages,
      messageTrend,
      chartData7Days,
      chartData30Days
    }
  } catch (error) {
    console.error('Database connection error:', error)
    return {
      projects: 0,
      featuredProjects: 0,
      certificates: 0,
      featuredCerts: 0,
      messages: 0,
      unreadMessages: 0,
      messageTrend: 'Koneksi database gagal',
      chartData7Days: [],
      chartData30Days: []
    }
  }
}

export default async function AdminDashboard() {
  const stats = await getStats()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Selamat datang di halaman administrasi portfolio Anda</p>
      </div>
      
      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
          trend={stats.unreadMessages > 0 ? "Perlu tindakan" : "Semua pesan dibaca"}
        />
      </div>

      {/* Analytics Graph Section */}
      <div className="grid gap-6 md:grid-cols-4">
        <DashboardChart data7Days={stats.chartData7Days} data30Days={stats.chartData30Days} />
      </div>
    </div>
  )
}