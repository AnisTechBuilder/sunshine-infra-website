"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function PublicOnlyChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/portal")) {
    return null;
  }
  return <>{children}</>;
}
