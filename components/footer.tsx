import Link from "next/link"
import { Github, Linkedin, Mail, Twitter } from "lucide-react"

export default function Footer() {
  return (
    <footer className="bg-background border-t border-primary/10 relative z-[1]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Navigation Links */}
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Navigation</h4>
            <ul className="space-y-2">
              <li>
                <Link href="#about" className="text-foreground hover:text-primary transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="#skills" className="text-foreground hover:text-primary transition-colors">
                  Skills
                </Link>
              </li>
              <li>
                <Link href="#projects" className="text-foreground hover:text-primary transition-colors">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="#certificates" className="text-foreground hover:text-primary transition-colors">
                  Certificates
                </Link>
              </li>
              <li>
                <Link href="#github" className="text-foreground hover:text-primary transition-colors">
                  GitHub
                </Link>
              </li>
              <li>
                <Link href="#contact" className="text-foreground hover:text-primary transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Social / Contact */}
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Connect</h4>
            <ul className="space-y-2 mb-4">
              <li className="text-foreground flex items-center gap-2 hover:text-primary transition-colors">
                <Mail className="w-4 h-4" />
                <a href="mailto:matin.rusydan@gmail.com">matin.rusydan@gmail.com</a>
              </li>
              <li className="text-foreground flex items-center gap-2 hover:text-primary transition-colors">
                <Github className="w-4 h-4" />
                <a href="https://github.com/matinrusydan" target="_blank" rel="noreferrer">@matinrusydan</a>
              </li>
            </ul>
            <div className="flex space-x-4 mt-6">
              <Link href="https://github.com/matinrusydan" target="_blank" className="text-muted-foreground hover:text-primary transition-colors">
                <Github className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Linkedin className="w-5 h-5" />
              </Link>
              <Link href="#" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="w-5 h-5" />
              </Link>
            </div>
          </div>

          {/* About Column */}
          <div className="text-left md:text-right">
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Matin Rusydan</h4>
            <p className="text-muted-foreground text-sm leading-relaxed mb-4">
              Aspiring Software Engineer & Technology Enthusiast exploring web development, data science, and scalable architectures.
            </p>
            <p className="text-muted-foreground text-sm">
              Indonesia
            </p>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="border-t border-primary/10 mt-12 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-muted-foreground text-sm">
            © {new Date().getFullYear()} Matin Rusydan. All rights reserved.
          </p>
          <div className="flex gap-4">
            <Link href="#" className="text-muted-foreground text-sm hover:text-primary transition-colors">
              Privacy Policy
            </Link>
            <Link href="#" className="text-muted-foreground text-sm hover:text-primary transition-colors">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
