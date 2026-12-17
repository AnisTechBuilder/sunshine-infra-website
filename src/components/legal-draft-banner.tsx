import { LEGAL_CONTENT } from "@content/site-content";

export function LegalDraftBanner() {
  return (
    <div
      role="note"
      aria-label="Legal draft notice"
      className="bg-sand-beige border-l-4 border-matte-black border border-outline-variant p-4 md:p-5 flex flex-col gap-1"
    >
      <p className="font-label text-label-md uppercase text-matte-black">
        {LEGAL_CONTENT.draftBanner}
      </p>
      <p className="font-body text-body-sm text-on-surface-variant">
        {LEGAL_CONTENT.draftFootnote}
      </p>
    </div>
  );
}
