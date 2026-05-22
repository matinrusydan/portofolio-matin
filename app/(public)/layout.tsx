import type React from "react"
import CardNav from "../../components/CardNav"

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const navItems = [
    {
      label: "Home",
      bgColor: "#170D27",
      textColor: "#FFFFFF",
      links: [{ label: "Go to Home", href: "/#intro", ariaLabel: "Navigate to Home section" }],
    },
    {
      label: "About",
      bgColor: "#271E37",
      textColor: "#FFFFFF",
      links: [{ label: "About Me", href: "/#about", ariaLabel: "Navigate to About section" }],
    },
    {
      label: "Skills",
      bgColor: "#1A1A2E",
      textColor: "#FFFFFF",
      links: [{ label: "Tech Stack", href: "/#skills", ariaLabel: "Navigate to Skills section" }],
    },
    {
      label: "Projects",
      bgColor: "#16213E",
      textColor: "#FFFFFF",
      links: [{ label: "View Projects", href: "/projects", ariaLabel: "Navigate to Projects page" }],
    },
    {
      label: "Certificates",
      bgColor: "#182034",
      textColor: "#FFFFFF",
      links: [{ label: "Achievements", href: "/#certificates", ariaLabel: "Navigate to Certificates section" }],
    },
    {
      label: "Contact",
      bgColor: "#0D0716",
      textColor: "#FFFFFF",
      links: [{ label: "Contact Me", href: "/#contact", ariaLabel: "Navigate to Contact section" }],
    },
  ]

  return (
    <>
      <div className="fixed top-0 left-0 w-full h-[100px] md:h-[120px] z-[100] pointer-events-none bg-gradient-to-b from-background via-background/40 to-transparent">
        <div className="pointer-events-auto w-[90%] max-w-[1100px] absolute left-1/2 -translate-x-1/2 top-[40px] md:top-[60px]">
          <CardNav
            logo="/logo-matbrew.png"
            logoAlt="Matbrew Logo"
            items={navItems}
            githubUrl="https://github.com/matinrusydan"
            githubLogo="/github-logo.svg"
            baseColor="transparent"
            menuColor="#FFFFFF"
          />
        </div>
      </div>
      {children}
    </>
  )
}
