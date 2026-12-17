import { SITE_META } from "@content/site-content";

export function DevPlaceholderBanner() {
  if (process.env.NODE_ENV !== "development") {
    return null;
  }

  return (
    <div
      role="status"
      aria-label="Placeholder content notice"
      className="bg-matte-black border-t border-champagne-gold/40 text-warm-ivory px-page-margin-mobile md:px-page-margin py-2.5 text-center"
    >
      <p className="font-label text-label-sm uppercase text-champagne-gold">
        DEV MODE · {SITE_META.placeholderNotice}
      </p>
    </div>
  );
}
