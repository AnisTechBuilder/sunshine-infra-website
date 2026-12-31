import type { Metadata } from "next";
import Image from "next/image";
import { PAGE_SEO } from "@content/site-content";
import { TEAM_MEMBERS } from "@/data/team";
import { buildMetadata } from "@/lib/seo";
import { CtaBand } from "@/components/cta-band";

export const metadata: Metadata = buildMetadata(PAGE_SEO.team);

export default function TeamPage() {
  return (
    <main className="pt-20 bg-warm-ivory">
      <section className="bg-warm-ivory py-section-md md:py-section-lg border-b border-outline-variant">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7 flex flex-col gap-4">
              <div className="w-12 border-t-2 border-champagne-gold" />
              <span className="font-label text-label-md uppercase text-on-surface-variant">
                The Studio
              </span>
              <h1 className="font-display text-[clamp(1.875rem,4vw,3rem)] leading-[1.18] text-on-surface text-balance">
                Our Team
              </h1>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <p className="font-body text-body-md text-on-surface-variant text-pretty">
                Architects, interior designers, and civil engineers collaborating from initial
                briefing to site handover.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-warm-ivory py-section-md md:py-section-lg">
        <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
          <div className="grid grid-cols-1 sm:grid-cols-2 min-[1200px]:grid-cols-4 gap-8">
            {TEAM_MEMBERS.map((member) => (
              <article
                key={member.name}
                className="h-full flex flex-col bg-warm-ivory border border-outline-variant"
              >
                <div className="relative aspect-[4/5] w-full overflow-hidden bg-sand-linen border-b border-champagne-gold/50">
                  <Image
                    src={member.photo}
                    alt={member.alt}
                    width={member.width}
                    height={member.height}
                    loading="lazy"
                    sizes="(max-width: 639px) 100vw, (max-width: 1199px) 50vw, 25vw"
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col gap-3">
                  <span className="font-label text-label-sm uppercase tracking-[0.12em] text-antique-gold">
                    {member.role}
                  </span>
                  <h2 className="font-headline text-headline-md text-on-surface">
                    {member.name}
                  </h2>
                  {member.qualification ? (
                    <>
                      <div className="w-10 border-t border-champagne-gold/70" />
                      <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                        {member.qualification}
                      </p>
                    </>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </main>
  );
}
