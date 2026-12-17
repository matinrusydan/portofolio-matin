import type React from "react";
import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { Manrope, Poppins } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Suspense } from "react";
import { Toaster } from "react-hot-toast";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-poppins",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Matin Rusydan",
  description:
    "Full-Stack & AI Systems Engineer portfolio — projects, case studies, skills, and interactive demos.",
  icons: {
    icon: "/logo-matbrew-bulat.png",
    shortcut: "/logo-matbrew-bulat.png",
    apple: "/logo-matbrew-bulat.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body
        className={`relative bg-background overflow-visible font-sans ${GeistSans.variable} ${GeistMono.variable} ${poppins.variable} ${manrope.variable}`}
      >
        {children}
        <Suspense fallback={null}>
          <Analytics />
        </Suspense>
        <Toaster />
      </body>
    </html>
  );
}
