import { HOME_CONTENT } from "@content/site-content";
import { EnquiryCtaLink } from "@/components/enquiry-cta-link";

interface CtaBandProps {
  eyebrow?: string;
  headline?: string;
  ctaLabel?: string;
  ctaHref?: string;
}

export function CtaBand({
  eyebrow = HOME_CONTENT.ctaBand.eyebrow,
  headline = HOME_CONTENT.ctaBand.headline,
  ctaLabel = HOME_CONTENT.ctaBand.ctaLabel,
  ctaHref = HOME_CONTENT.ctaBand.ctaHref,
}: CtaBandProps) {
  return (
    <section className="bg-sand-beige py-section-md md:py-section-lg">
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-8 flex flex-col gap-4">
            <span className="font-label text-label-md uppercase text-on-surface">{eyebrow}</span>
            <h2 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
              {headline}
            </h2>
          </div>
          <div className="md:col-span-4 flex md:justify-end">
            <EnquiryCtaLink
              href={ctaHref}
              data-component-id="button-primary"
              data-component-type="button"
              data-component-variant="primary"
              className="shrink-0 inline-flex items-center justify-center bg-primary text-on-primary px-8 py-4 rounded-none uppercase transition-colors duration-state-change ease-state-change hover:bg-antique-gold hover:text-on-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <span className="font-label text-label-lg uppercase">{ctaLabel}</span>
            </EnquiryCtaLink>
          </div>
        </div>
      </div>
    </section>
  );
}
