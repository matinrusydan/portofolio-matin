'use client'

import { FormEvent, useEffect, useState } from 'react'
import Link from 'next/link'
import toast from 'react-hot-toast'
import { ExternalLink, Save, Settings2 } from 'lucide-react'
import { apiEndpoints } from '@/lib/api'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'

type SettingsForm = {
  ownerName: string
  heroHeadlineLine1: string
  heroHeadlineLine2: string
  heroDescription: string
  contactEmail: string
  githubUrl: string
  contactFormEnabled: boolean
  showCertificatesSection: boolean
  showGithubSection: boolean
  maintenanceMode: boolean
}

const DEFAULT_FORM: SettingsForm = {
  ownerName: 'Matin Rusydan',
  heroHeadlineLine1: 'Technology',
  heroHeadlineLine2: 'Enthusiast',
  heroDescription: 'Bridging User Experience and Advanced Technologies',
  contactEmail: '',
  githubUrl: 'https://github.com/matinrusydan',
  contactFormEnabled: true,
  showCertificatesSection: true,
  showGithubSection: true,
  maintenanceMode: false,
}

export default function SettingsPage() {
  const [form, setForm] = useState<SettingsForm>(DEFAULT_FORM)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [lastUpdated, setLastUpdated] = useState<string | null>(null)

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch(apiEndpoints.settings)
        if (!response.ok) throw new Error('Unable to load settings')
        const settings = await response.json()
        setForm({
          ...DEFAULT_FORM,
          ...settings,
          contactEmail: settings.contactEmail || '',
          githubUrl: settings.githubUrl || '',
        })
        setLastUpdated(settings.updatedAt || null)
      } catch (error) {
        console.error('Failed to load settings:', error)
        toast.error('Pengaturan tidak dapat dimuat.')
      } finally {
        setLoading(false)
      }
    }

    loadSettings()
  }, [])

  function updateField<K extends keyof SettingsForm>(key: K, value: SettingsForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)

    try {
      const response = await fetch(apiEndpoints.settings, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const result = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(result?.error || 'Pengaturan gagal disimpan.')
      }

      const settings = result
      setLastUpdated(settings.updatedAt)
      toast.success('Pengaturan situs tersimpan.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Pengaturan gagal disimpan.')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-sm text-muted-foreground">Memuat pengaturan...</div>
  }

  return (
    <form className="space-y-6" onSubmit={handleSubmit}>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <Settings2 className="h-6 w-6" />
            <h1 className="text-3xl font-bold">Settings</h1>
          </div>
          <p className="text-muted-foreground">Atur konten utama dan status operasional portfolio.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" type="button">
            <Link href="/" target="_blank">
              Preview
              <ExternalLink className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button disabled={saving} type="submit">
            <Save className="mr-2 h-4 w-4" />
            {saving ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Identitas Homepage</CardTitle>
            <CardDescription>Teks hero dan jalur kontak yang tampil untuk pengunjung.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="ownerName">Nama pemilik</Label>
              <Input
                id="ownerName"
                value={form.ownerName}
                onChange={(event) => updateField('ownerName', event.target.value)}
                required
              />
            </div>
            <div className="space-y-3">
              <div>
                <Label>Headline hero (wajib 2 baris)</Label>
                <p className="mt-1 text-xs text-muted-foreground">
                  Setiap input menjadi tepat satu baris pada hero, maksimal 28 karakter.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="heroHeadlineLine1">Baris 1</Label>
                  <Input
                    id="heroHeadlineLine1"
                    value={form.heroHeadlineLine1}
                    onChange={(event) => updateField('heroHeadlineLine1', event.target.value)}
                    maxLength={28}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="heroHeadlineLine2">Baris 2</Label>
                  <Input
                    id="heroHeadlineLine2"
                    value={form.heroHeadlineLine2}
                    onChange={(event) => updateField('heroHeadlineLine2', event.target.value)}
                    maxLength={28}
                    required
                  />
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="heroDescription">Deskripsi hero</Label>
              <Textarea
                id="heroDescription"
                value={form.heroDescription}
                onChange={(event) => updateField('heroDescription', event.target.value)}
                rows={4}
                required
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contactEmail">Email publik alternatif</Label>
                <Input
                  id="contactEmail"
                  type="email"
                  placeholder="hello@example.com"
                  value={form.contactEmail}
                  onChange={(event) => updateField('contactEmail', event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="githubUrl">GitHub URL</Label>
                <Input
                  id="githubUrl"
                  type="url"
                  placeholder="https://github.com/username"
                  value={form.githubUrl}
                  onChange={(event) => updateField('githubUrl', event.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Status Situs</CardTitle>
              <CardDescription>Kontrol fitur yang dapat dilihat atau digunakan pengunjung.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <SettingToggle
                title="Form kontak aktif"
                description="Izinkan pesan baru masuk ke inbox."
                checked={form.contactFormEnabled}
                onCheckedChange={(checked) => updateField('contactFormEnabled', checked)}
              />
              <SettingToggle
                title="Tampilkan sertifikat"
                description="Render bagian sertifikat unggulan di homepage."
                checked={form.showCertificatesSection}
                onCheckedChange={(checked) => updateField('showCertificatesSection', checked)}
              />
              <SettingToggle
                title="Tampilkan GitHub"
                description="Render grafik kontribusi GitHub di homepage."
                checked={form.showGithubSection}
                onCheckedChange={(checked) => updateField('showGithubSection', checked)}
              />
              <SettingToggle
                title="Maintenance mode"
                description="Tampilkan pemberitahuan pembaruan di situs."
                checked={form.maintenanceMode}
                onCheckedChange={(checked) => updateField('maintenanceMode', checked)}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Ringkasan Konfigurasi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Status publik</span>
                <Badge variant={form.maintenanceMode ? 'destructive' : 'secondary'}>
                  {form.maintenanceMode ? 'Maintenance' : 'Online'}
                </Badge>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Inbox</span>
                <Badge variant={form.contactFormEnabled ? 'secondary' : 'outline'}>
                  {form.contactFormEnabled ? 'Menerima pesan' : 'Ditutup'}
                </Badge>
              </div>
              {lastUpdated && (
                <p className="border-t pt-3 text-xs text-muted-foreground">
                  Diperbarui {new Date(lastUpdated).toLocaleString('id-ID')}
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </form>
  )
}

function SettingToggle({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string
  description: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="space-y-1">
        <Label>{title}</Label>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={title} />
    </div>
  )
}
