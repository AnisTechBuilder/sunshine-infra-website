import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";

import { PAGE_SEO } from "@content/site-content";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = buildMetadata(PAGE_SEO.portal);

export default function PortalNoticePage() {
  return (
    <main className="pt-20 flex-1 bg-warm-ivory flex items-center py-section-md md:py-section-lg">
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin w-full">
        <div className="max-w-2xl mx-auto bg-sand-linen border border-outline-variant border-t-2 border-t-champagne-gold p-8 md:p-12 flex flex-col gap-6">
          <div className="flex items-center gap-3 text-antique-gold">
            <Lock className="w-5 h-5" />
            <span className="font-label text-label-md uppercase">
              Management &amp; Client Portal
            </span>
          </div>

          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Portal authentication arrives in Phase 2
          </h1>

          <p className="font-body text-body-md text-on-surface-variant text-pretty">
            This Phase 1 release delivers the public corporate website and server-validated enquiry
            capture. Role-based Admin, Staff, and Client Portal authentication—along with project
            dashboards, site logs, drawings, and notification dispatch—will be activated in the next
            development phase.
          </p>

          <div className="flex flex-wrap gap-4 pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center bg-matte-black text-warm-ivory px-6 py-3.5 font-label text-label-md uppercase transition-colors hover:bg-antique-gold hover:text-on-accent"
            >
              Return Home
            </Link>
            <Link
              href="/#inquiry"
              className="inline-flex items-center justify-center min-h-[44px] border border-matte-black text-on-surface px-6 py-3.5 font-label text-label-md uppercase transition-colors hover:bg-matte-black hover:text-warm-ivory"
            >
              Start an Inquiry
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
