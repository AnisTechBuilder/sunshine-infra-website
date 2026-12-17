import type { Metadata } from "next";
import Image from "next/image";
import { PAGE_SEO, TEAM_MEMBERS } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";
import { PlaceholderBadge } from "@/components/placeholder-badge";

export const metadata: Metadata = buildMetadata(PAGE_SEO.team);

export default function TeamPage() {
  return (
    <main className="pt-20">
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-label text-label-md uppercase text-on-surface-variant">
                  The Studio
                </span>
                <PlaceholderBadge label="Placeholder Profiles" />
              </div>
              <h1 className="font-display text-display-xl-mobile md:text-display-lg text-on-surface text-balance">
                Leadership &amp; multidisciplinary practice
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Architects, interior designers, and civil engineers working together from studio
                briefing to final handover. Unverified team names and portraits remain marked as
                placeholders until approved by the owner.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {TEAM_MEMBERS.map((member) => (
              <article key={member.id} className="flex flex-col gap-4">
                <div className="relative aspect-[3/4] w-full bg-surface-container-low border border-outline-variant flex items-center justify-center overflow-hidden">
                  {member.portraitImage ? (
                    <Image
                      src={member.portraitImage}
                      alt={member.portraitAlt}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-2 px-4 text-center">
                      <span className="font-label text-label-md uppercase text-on-surface">
                        Portrait
                      </span>
                      {member.isPlaceholder && <PlaceholderBadge label="Placeholder" />}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <h2 className="font-headline text-headline-sm text-on-surface">{member.name}</h2>
                  <p className="font-label text-label-md uppercase text-antique-gold">
                    {member.role}
                  </p>
                  <p className="font-label text-label-sm uppercase text-on-surface-variant">
                    {member.discipline}
                  </p>
                </div>

                <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                  {member.bio}
                </p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
