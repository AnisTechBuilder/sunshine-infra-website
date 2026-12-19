"use client";

import { useEffect, useRef, useState } from "react";
import { TEAM_MEMBERS_DATA, type TeamMemberProfile } from "@/data/team";

function TeamMemberCard({
  member,
  index,
  revealed,
  reduceMotion,
}: {
  member: TeamMemberProfile;
  index: number;
  revealed: boolean;
  reduceMotion: boolean;
}) {
  const [imageMissing, setImageMissing] = useState(false);
  const showVisible = reduceMotion || revealed;

  return (
    <article
      style={
        reduceMotion
          ? undefined
          : { transitionDelay: revealed ? `${index * 90}ms` : "0ms" }
      }
      className={`group h-full flex flex-col bg-warm-ivory border border-champagne-gold/65 hover:border-champagne-gold transition-all duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100 ${
        showVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
      }`}
    >
      {/* 4:5 portrait frame with thin champagne-gold border that intensifies on hover */}
      <div className="p-3 pb-0">
        <div className="relative w-full aspect-[4/5] bg-sand-linen border border-champagne-gold/75 group-hover:border-champagne-gold group-hover:ring-1 group-hover:ring-champagne-gold/50 transition-all duration-hover-reveal ease-hover-reveal overflow-hidden">
          {imageMissing ? (
            <div
              className="w-full h-full flex items-center justify-center bg-warm-ivory"
              role="img"
              aria-label={member.alt}
            >
              <div className="w-24 h-24 rounded-full border-2 border-champagne-gold flex items-center justify-center bg-warm-ivory">
                <span className="font-headline text-2xl text-matte-black tracking-wide">
                  {member.initials}
                </span>
              </div>
            </div>
          ) : (
            <picture className="block w-full h-full">
              <source srcSet={member.photoWebp} type="image/webp" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={member.photo}
                alt={member.alt}
                width={800}
                height={1000}
                loading="lazy"
                decoding="async"
                onError={() => setImageMissing(true)}
                className="w-full h-full object-cover object-top transition-transform duration-hover-reveal ease-hover-reveal group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
              />
            </picture>
          )}
        </div>
      </div>

      {/* Editorial typography card body */}
      <div className="p-6 flex-1 flex flex-col justify-between gap-4">
        <div className="flex flex-col gap-2.5">
          <span className="inline-flex self-start bg-matte-black text-champagne-gold px-2.5 py-1 font-label text-label-sm uppercase tracking-[0.18em]">
            {member.role}
          </span>

          <h3 className="font-headline text-[24px] leading-[1.25] text-matte-black">
            {member.name}
          </h3>
        </div>

        <div className="flex flex-col gap-3">
          <div className="w-12 border-t border-champagne-gold" role="separator" />
          <p className="font-body text-[14px] sm:text-[15px] leading-[1.55] text-on-surface-variant">
            {member.qualification}
          </p>

          {member.linkedin && member.linkedin.trim().length > 0 ? (
            <a
              href={member.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start font-label text-label-sm uppercase text-matte-black underline decoration-champagne-gold underline-offset-4 hover:text-on-surface-variant focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
            >
              LinkedIn Profile
            </a>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function TeamSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) {
      setReduceMotion(true);
      setRevealed(true);
      return;
    }

    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="team"
      ref={sectionRef}
      aria-labelledby="team-heading"
      className="bg-warm-ivory py-section-sm sm:py-section-md md:py-section-lg border-t border-outline-variant scroll-mt-24"
    >
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-12 md:gap-16">
        <div className="flex flex-col gap-4 max-w-2xl">
          <div
            data-component-id="divider-gold-accent"
            data-component-type="divider"
            data-component-variant="gold-accent"
            className="w-12 border-t-2 border-champagne-gold"
            role="separator"
          />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            The people behind the work
          </span>
          <h2
            id="team-heading"
            className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface"
          >
            Our Team
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 items-stretch">
          {TEAM_MEMBERS_DATA.map((member, index) => (
            <TeamMemberCard
              key={member.id}
              member={member}
              index={index}
              revealed={revealed}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
