import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import "./globals.css"
import { Background } from "../components/Background"
import { Toaster } from 'react-hot-toast'

export const metadata: Metadata = {
  title: "Matin Rusydan",
  description: "Created with v0",
  generator: "v0.app",
  icons: {
    icon: "/logo-matbrew-bulat.png",
    shortcut: "/logo-matbrew-bulat.png",
    apple: "/logo-matbrew-bulat.png",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`relative bg-background overflow-visible font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <Background />
        <Suspense fallback={null}>
          {children}
          <Analytics />
          <Toaster />
        </Suspense>
      </body>
    </html>
  )
}
