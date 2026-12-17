import type React from "react";
import CardNav, { type NavItem } from "../../components/CardNav";

const NAV_ITEMS: NavItem[] = [
  {
    label: "Home",
    bgColor: "#170D27",
    textColor: "#FFFFFF",
    links: [
      {
        label: "Go to Home",
        href: "/#intro",
        ariaLabel: "Navigate to Home section",
      },
    ],
  },
  {
    label: "About",
    bgColor: "#271E37",
    textColor: "#FFFFFF",
    links: [
      {
        label: "About Me",
        href: "/#about",
        ariaLabel: "Navigate to About section",
      },
    ],
  },
  {
    label: "Skills",
    bgColor: "#1A1A2E",
    textColor: "#FFFFFF",
    links: [
      {
        label: "Tech Stack",
        href: "/#skills",
        ariaLabel: "Navigate to Skills section",
      },
    ],
  },
  {
    label: "Projects",
    bgColor: "#16213E",
    textColor: "#FFFFFF",
    links: [
      {
        label: "View Projects",
        href: "/projects",
        ariaLabel: "Navigate to Projects page",
      },
    ],
  },
  {
    label: "Certificates",
    bgColor: "#182034",
    textColor: "#FFFFFF",
    links: [
      {
        label: "Achievements",
        href: "/#certificates",
        ariaLabel: "Navigate to Certificates section",
      },
    ],
  },
  {
    label: "Contact",
    bgColor: "#0D0716",
    textColor: "#FFFFFF",
    links: [
      {
        label: "Contact Me",
        href: "/#contact",
        ariaLabel: "Navigate to Contact section",
      },
    ],
  },
];

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>): React.JSX.Element {
  return (
    <>
      <header
        className="fixed top-0 left-0 w-full h-[130px] md:h-[160px] z-[100] pointer-events-none"
        style={{
          background:
            "linear-gradient(to bottom, var(--background) 0%, color-mix(in oklab, var(--background) 60%, transparent) 50%, transparent 100%)",
        }}
      >
        <div className="pointer-events-auto w-[90%] max-w-[1100px] absolute left-1/2 -translate-x-1/2 top-[30px] md:top-[45px]">
          <CardNav
            logo="/logo-matbrew.svg"
            logoAlt="Matbrew Logo"
            items={NAV_ITEMS}
            githubUrl="https://github.com/matinrusydan"
            githubLogo="/github-logo.svg"
            baseColor="transparent"
            menuColor="#FFFFFF"
          />
        </div>
      </header>
      <div className="pt-[130px] md:pt-[175px] w-full max-w-full overflow-x-clip">
        {children}
      </div>
    </>
  );
}
