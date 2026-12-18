import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "Studio Portal",
    template: "%s | SUNSHINE INFRA Portal",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function PortalLayout({ children }: { children: ReactNode }) {
  return <div className="min-h-screen bg-warm-ivory text-on-surface">{children}</div>;
}
