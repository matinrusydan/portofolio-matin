import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  CheckCircle2,
  ExternalLink,
  Github,
  Globe,
  KeyRound,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Footer from "@/components/footer";
import {
  getCaseStudyBySlug,
  getPortfolioCaseStudies,
} from "@/lib/portfolio-catalog";

export const revalidate = 3600;

export function generateStaticParams(): Array<{ slug: string }> {
  return getPortfolioCaseStudies().map((study) => ({
    slug: study.slug,
  }));
}

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    return { title: "Case Study Not Found | Matin Rusydan" };
  }
  return {
    title: `${study.title} | Case Study — Matin Rusydan`,
    description: study.description,
  };
}

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const study = getCaseStudyBySlug(slug);
  if (!study) {
    notFound();
  }

  const others = getPortfolioCaseStudies().filter(
    (item) => item.slug !== study.slug,
  );

  return (
    <main className="relative min-h-screen flex flex-col justify-between">
      <div className="portfolio-section pt-0 flex-1 relative z-10">
        <div className="portfolio-container max-w-5xl mx-auto space-y-12">
          <div>
            <Link
              href="/projects"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Projects &amp; Case Studies
            </Link>

            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Badge
                variant="secondary"
                className="bg-primary/15 text-primary border-primary/30"
              >
                {study.category}
              </Badge>
              <Badge
                variant="outline"
                className="border-primary/20 text-muted-foreground"
              >
                Verified Portfolio Demo
              </Badge>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold font-manrope tracking-tight text-foreground leading-tight">
              {study.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-3xl">
              {study.description}
            </p>

            <div className="mt-6 flex flex-wrap gap-2">
              {study.techStack.map((tech) => (
                <Badge
                  key={tech}
                  variant="secondary"
                  className="bg-primary/10 text-primary border border-primary/20"
                >
                  {tech}
                </Badge>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {study.liveDemoUrl ? (
                <Button asChild size="lg" className="rounded-md">
                  <a
                    href={study.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink className="w-4 h-4 mr-2" />
                    Open Live Demo
                  </a>
                </Button>
              ) : (
                <Button
                  type="button"
                  size="lg"
                  variant="secondary"
                  disabled
                  className="rounded-md opacity-80"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Live Demo Slot ({study.liveDemoEnvKey})
                </Button>
              )}

              {study.productionUrl && (
                <Button
                  asChild
                  size="lg"
                  variant="secondary"
                  className="rounded-md"
                >
                  <a
                    href={study.productionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Globe className="w-4 h-4 mr-2" />
                    Production Site
                  </a>
                </Button>
              )}

              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-md border-primary/25"
              >
                <a
                  href={study.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github className="w-4 h-4 mr-2" />
                  GitHub Repository
                </a>
              </Button>
            </div>
          </div>

          <section className="overflow-hidden rounded-xl border border-primary/20 bg-background/80 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between border-b border-primary/15 bg-secondary/20 px-4 py-2.5 text-xs text-muted-foreground">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/70" />
              </div>
              <span className="truncate font-mono text-[11px]">
                {study.liveDemoUrl ?? study.slug}
              </span>
              <span className="text-[11px] uppercase tracking-wider text-primary/80">
                Live Preview
              </span>
            </div>
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-muted/30">
              <Image
                src={study.imagePath}
                alt={`Preview of ${study.title}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-cover object-top"
              />
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                Engineering Context
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {study.problem}
              </p>
            </div>
            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-3">
              <h2 className="text-lg font-semibold text-foreground">
                Simulation Architecture
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {study.solution}
              </p>
            </div>
          </section>

          <section className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <h2 className="text-xl font-semibold text-foreground">
                System Architecture
              </h2>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-primary/15 bg-black/50 p-4 text-xs sm:text-sm font-mono text-primary/90 leading-relaxed">
              {study.architectureDiagram}
            </pre>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Key Implemented Features
              </h2>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {study.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Security &amp; Demo Safeguards
                </h2>
              </div>
              <ul className="space-y-3 text-sm text-muted-foreground">
                {study.securityAndSimulation.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="grid gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-4">
              <div className="flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Demo Accounts
                </h2>
              </div>
              <div className="space-y-2.5">
                {study.demoCredentials.map((cred) => (
                  <div
                    key={cred.email}
                    className="rounded-lg border border-primary/10 bg-secondary/10 p-3 text-xs space-y-1"
                  >
                    <div className="font-semibold text-foreground">
                      {cred.role}
                    </div>
                    <div className="font-mono text-muted-foreground">
                      {cred.email} · {cred.password}
                    </div>
                    {cred.note && (
                      <div className="text-primary/80">{cred.note}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-primary/15 bg-background/80 backdrop-blur-md p-6 space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                Verified Checks
              </h2>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {study.verifiedChecks.map((check) => (
                  <li key={check} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{check}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="rounded-xl border border-primary/25 bg-primary/5 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-foreground">
                Interested in collaborating or hiring?
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Available for Full-Stack / AI Systems Engineer roles and
                freelance web builds.
              </p>
            </div>
            <Button asChild size="lg" className="rounded-md shrink-0">
              <Link href="/#contact">Get in Touch</Link>
            </Button>
          </section>

          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground">
              Other Case Studies
            </h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {others.map((other) => (
                <Link
                  key={other.slug}
                  href={`/projects/${other.slug}`}
                  className="rounded-xl border border-primary/15 bg-background/70 p-4 hover:border-primary/40 transition-colors space-y-1.5"
                >
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-primary/80">
                    {other.category}
                  </div>
                  <div className="text-sm font-semibold text-foreground line-clamp-2">
                    {other.title}
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </main>
  );
}
