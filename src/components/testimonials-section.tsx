import { SHOW_TESTIMONIALS, TESTIMONIALS } from "@content/site-content";

/**
 * Client testimonials section.
 * Remains completely hidden until `SHOW_TESTIMONIALS` is enabled and approved client quotes exist.
 */
export function TestimonialsSection() {
  if (!SHOW_TESTIMONIALS || TESTIMONIALS.length === 0) {
    return null;
  }

  return (
    <section
      id="testimonials"
      aria-labelledby="testimonials-heading"
      className="bg-sand-linen py-section-sm sm:py-section-md md:py-section-lg border-y border-outline-variant"
    >
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10">
        <div className="flex flex-col gap-3 max-w-2xl">
          <div className="w-12 border-t-2 border-champagne-gold" />
          <span className="font-label text-label-md uppercase text-on-surface-variant">
            Client Perspectives
          </span>
          <h2
            id="testimonials-heading"
            className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface"
          >
            What clients share
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {TESTIMONIALS.map((item) => (
            <blockquote
              key={`${item.clientName}-${item.projectTitle}`}
              className="bg-warm-ivory border-t-2 border-champagne-gold p-6 sm:p-8 flex flex-col justify-between gap-6"
            >
              <p className="font-body text-body-md text-on-surface text-pretty">
                “{item.quote}”
              </p>
              <footer className="flex flex-col gap-0.5 border-t border-outline-variant pt-4">
                <span className="font-headline text-headline-sm text-on-surface">
                  {item.clientName}
                </span>
                <span className="font-label text-label-sm uppercase text-on-surface-variant">
                  {item.projectTitle}
                </span>
              </footer>
            </blockquote>
          ))}
        </div>
      </div>
    </section>
  );
}
