import { HOME_CONTENT, WHY_CHOOSE_US } from "@content/site-content";

interface WhyChooseUsSectionProps {
  background?: "ivory" | "linen";
}

export function WhyChooseUsSection({ background = "linen" }: WhyChooseUsSectionProps) {
  const bgClass = background === "ivory" ? "bg-warm-ivory" : "bg-sand-linen";

  return (
    <section id="why-choose-us" className={`${bgClass} py-section-sm sm:py-section-md md:py-section-lg border-y border-outline-variant`}>
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin flex flex-col gap-10 md:gap-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-end">
          <div className="md:col-span-6 flex flex-col gap-3">
            <div className="w-12 border-t-2 border-champagne-gold" />
            <span className="font-label text-label-md uppercase text-on-surface-variant">
              {HOME_CONTENT.whyChooseUsSection.eyebrow}
            </span>
            <h2 className="font-headline text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.25] text-on-surface text-balance">
              {HOME_CONTENT.whyChooseUsSection.title}
            </h2>
          </div>
          <div className="md:col-span-5 md:col-start-8">
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {HOME_CONTENT.whyChooseUsSection.description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {WHY_CHOOSE_US.map((item) => (
            <div
              key={item.number}
              className="bg-warm-ivory border-t-2 border-champagne-gold p-6 flex flex-col gap-3"
            >
              <span className="font-label text-label-md uppercase text-antique-gold tabular-nums">
                {item.number}
              </span>
              <h3 className="font-headline text-headline-sm text-on-surface">{item.title}</h3>
              <p className="font-body text-body-sm text-on-surface-variant text-pretty">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
