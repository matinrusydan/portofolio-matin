import Link from "next/link";
import { Github, Linkedin, Mail } from "lucide-react";

type FooterProps = {
  ownerName?: string;
  contactEmail?: string | null;
  githubUrl?: string | null;
  showCertificates?: boolean;
  showGithub?: boolean;
};

export default function Footer({
  ownerName = "Matin Rusydan",
  contactEmail,
  githubUrl,
  showCertificates = true,
  showGithub = true,
}: FooterProps) {
  const publicEmail = contactEmail || "matin.rusydan@gmail.com";
  const publicGithub = githubUrl || "https://github.com/matinrusydan";

  return (
    <footer className="bg-background border-t border-primary/10 relative z-[1] w-full max-w-full overflow-hidden">
      <div className="portfolio-container py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Navigation Links */}
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Navigation
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/#about"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  href="/#skills"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Skills
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Projects
                </Link>
              </li>
              {showCertificates && (
                <li>
                  <Link
                    href="/#certificates"
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    Certificates
                  </Link>
                </li>
              )}
              {showGithub && (
                <li>
                  <Link
                    href="/#github"
                    className="text-foreground hover:text-primary transition-colors"
                  >
                    GitHub
                  </Link>
                </li>
              )}
              <li>
                <Link
                  href="/#contact"
                  className="text-foreground hover:text-primary transition-colors"
                >
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Social / Contact */}
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              Connect
            </h4>
            <ul className="space-y-2 mb-4">
              <li className="text-foreground flex items-center gap-2 hover:text-primary transition-colors">
                <Mail className="w-4 h-4" />
                <a href={`mailto:${publicEmail}`}>{publicEmail}</a>
              </li>
              <li className="text-foreground flex items-center gap-2 hover:text-primary transition-colors">
                <Github className="w-4 h-4" />
                <a href={publicGithub} target="_blank" rel="noreferrer">
                  GitHub Profile
                </a>
              </li>
            </ul>
            <div className="flex space-x-4 mt-6">
              <Link
                href="https://www.linkedin.com/in/matin-rusydan-b87671368/"
                className="text-muted-foreground hover:text-primary transition-colors"
              >
                <Linkedin className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* About Column */}
          <div className="text-left md:text-right">
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
              {ownerName}
            </h4>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              Aspiring Software Engineer & Technology Enthusiast exploring web
              development, data science, and scalable architectures.
            </p>
            <p className="text-muted-foreground text-sm">Indonesia</p>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-primary/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} {ownerName}. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link
              href="/privacy"
              className="text-muted-foreground text-sm hover:text-primary transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-muted-foreground text-sm hover:text-primary transition-colors"
            >
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
