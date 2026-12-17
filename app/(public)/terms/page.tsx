import Footer from "@/components/footer";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service | Matin Rusydan",
  description:
    "Read our Terms of Service to understand the rules and guidelines for using our website.",
};

export default function TermsOfServicePage() {
  return (
    <main className="relative overflow-visible min-h-screen flex flex-col justify-between bg-background">
      {/* Subtle monochrome decorative layer masked seamlessly from top */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_85%,transparent_100%)]" />

      <div className="portfolio-section pt-0 flex-1 relative z-10">
        <div className="portfolio-container max-w-4xl">
          {/* Header */}
          <div className="mb-12 border-b border-primary/10 pb-6">
            <h1 className="text-3xl font-bold md:text-5xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
              Terms of Service
            </h1>
            <p className="text-muted-foreground text-sm">
              Last updated:{" "}
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Content */}
          <div className="space-y-8 text-muted-foreground leading-relaxed text-sm md:text-base">
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                1. Agreement to Terms
              </h2>
              <p>
                By accessing or browsing this portfolio website, you agree to
                comply with and be bound by these Terms of Service. If you do
                not agree with any part of these terms, please do not use this
                website.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                2. Intellectual Property Rights
              </h2>
              <p>
                All content on this website, including but not limited to source
                code, projects, designs, graphics, logos, text, and overall
                presentation, is the intellectual property of Matin Rusydan
                unless stated otherwise. You may view, download, and print
                contents for personal, non-commercial use only. Unauthorized
                replication, redistribution, or commercial exploitation is
                strictly prohibited without prior written consent.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                3. Acceptable Use
              </h2>
              <p>
                When using the contact form or browsing this website, you agree
                to:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>Submit accurate, truthful, and lawful information.</li>
                <li>
                  Refrain from transmitting spam, malicious scripts, viruses, or
                  offensive content.
                </li>
                <li>
                  Avoid executing automated scripts, scrapers, or DDoS attacks
                  against our servers.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                4. Limitation of Liability
              </h2>
              <p>
                This website and its project presentations are provided on an
                &ldquo;as-is&rdquo; and &ldquo;as-available&rdquo; basis without
                any warranties of any kind. I make no representations or
                warranties that the information on this website is complete,
                accurate, or free from error. I shall not be liable for any
                direct, indirect, incidental, or consequential damages resulting
                from the use or inability to use this site.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                5. Governing Law
              </h2>
              <p>
                These Terms of Service shall be governed by and construed in
                accordance with the laws of the Republic of Indonesia, without
                regard to conflict of law principles.
              </p>
            </section>

            <section className="space-y-3 border-t border-primary/10 pt-6">
              <h2 className="text-xl font-semibold text-foreground">
                Contact Info
              </h2>
              <p>
                If you have any questions or concern regarding these terms,
                please contact me at:
              </p>
              <p className="text-primary font-medium">
                <a href="mailto:matin.rusydan@gmail.com">
                  matin.rusydan@gmail.com
                </a>
              </p>
            </section>
          </div>
        </div>
      </div>
      <Footer />
    </main>
  );
}
