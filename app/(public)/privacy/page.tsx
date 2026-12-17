import Footer from "@/components/footer";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | Matin Rusydan",
  description:
    "Read our Privacy Policy to understand how we collect, use, and protect your information.",
};

export default function PrivacyPolicyPage() {
  return (
    <main className="relative overflow-visible min-h-screen flex flex-col justify-between bg-background">
      {/* Subtle monochrome decorative layer masked seamlessly from top */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:linear-gradient(to_bottom,transparent_0%,black_18%,black_85%,transparent_100%)]" />

      <div className="portfolio-section flex-1 relative z-10">
        <div className="portfolio-container max-w-4xl">
          {/* Header */}
          <div className="mb-12 border-b border-primary/10 pb-6">
            <h1 className="text-3xl font-bold md:text-5xl bg-gradient-to-r from-foreground via-primary to-foreground bg-clip-text text-transparent mb-4">
              Privacy Policy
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
                1. Introduction
              </h2>
              <p>
                Welcome to my portfolio website. Your privacy is critically
                important to me. This Privacy Policy explains how I collect,
                use, store, and protect your information when you visit my
                website or use the contact form provided here.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                2. Information I Collect
              </h2>
              <p>
                When you interact with my website, I may collect the following
                information:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  <strong className="text-foreground">
                    Contact Form Data:
                  </strong>{" "}
                  When you send a message, I collect your name, email address,
                  and the message content so that I can respond to your inquiry.
                </li>
                <li>
                  <strong className="text-foreground">
                    Technical Log Data:
                  </strong>{" "}
                  For security and analytics purposes, my system may log
                  metadata such as your IP address, browser user agent, and
                  timestamp.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                3. How I Use Your Information
              </h2>
              <p>
                The collected information is used solely for the following
                purposes:
              </p>
              <ul className="list-disc pl-6 space-y-2">
                <li>
                  To respond directly to your contact requests or professional
                  inquiries.
                </li>
                <li>
                  To maintain website performance, prevent spam attacks, and
                  ensure database security.
                </li>
                <li>
                  No data collected through this website is sold, shared, or
                  distributed to third-party advertisers.
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                4. Cookies and Analytics
              </h2>
              <p>
                This website may use essential cookies or local storage to
                enhance your browsing experience (such as saving dark/light mode
                preferences). Standard system logging does not track your
                behavior across other websites.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                5. Data Retention
              </h2>
              <p>
                Contact messages and their associated metadata are stored
                securely in my database. I will retain this data for as long as
                necessary to fulfill professional communication with you, or
                until you request its deletion.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-foreground">
                6. Your Rights
              </h2>
              <p>
                You have the right to request access to the information you have
                submitted through the contact form, request corrections, or
                request complete deletion of your data from my database. To
                exercise these rights, please contact me using the email listed
                below.
              </p>
            </section>

            <section className="space-y-3 border-t border-primary/10 pt-6">
              <h2 className="text-xl font-semibold text-foreground">
                Contact Me
              </h2>
              <p>
                If you have any questions about this Privacy Policy, please feel
                free to reach out to:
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
