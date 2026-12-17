"use client";

import { Button } from "@/components/ui/button";
import ProfileCard from "@/components/ProfileCard";
import { DEFAULT_PROFILE } from "@/lib/site-settings";

// Definisikan tipe data untuk props
interface Profile {
  name?: string;
  photo?: string;
  title?: string;
  about?: string;
}

// Komponen utama untuk seksi "About"
export function AboutSection({ profile = {} }: { profile?: Profile }) {
  const activeProfile = { ...DEFAULT_PROFILE, ...profile };

  return (
    <section
      id="about"
      className="portfolio-section portfolio-section--screen overflow-hidden bg-background text-foreground relative z-[1] w-full max-w-full"
    >
      <div className="portfolio-container">
        <div className="flex flex-col-reverse md:flex-row items-center justify-center gap-8 md:gap-16">
          {/* Kolom Teks */}
          <div className="flex-1 text-center md:text-left max-w-2xl">
            <h1 className="font-manrope text-4xl md:text-5xl font-bold tracking-tight text-white">
              About Me
            </h1>
            <p className="mt-4 text-base md:text-lg text-pretty text-gray-400">
              {activeProfile.about}
            </p>
            <Button
              size="lg"
              className="mt-8 rounded-md px-10"
              onClick={() => {
                document
                  .getElementById("contact")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Contact Me
            </Button>
          </div>

          {/* Kolom Gambar */}
          <div className="flex-1 flex justify-center md:justify-end max-w-md">
            <ProfileCard
              name={activeProfile.name}
              title={activeProfile.title}
              handle="matinrusydan"
              status="Online"
              contactText="Contact Me"
              avatarUrl={activeProfile.photo}
              onContactClick={() => {
                document
                  .getElementById("contact")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
