"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

export function scrollToEnquiryAndFocusName() {
  const section = document.getElementById("enquiry");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const nameInput = document.getElementById("enquiry-name") as HTMLInputElement | null;
  if (nameInput) {
    window.setTimeout(() => {
      nameInput.focus({ preventScroll: true });
    }, 250);
  }
}

interface EnquiryCtaLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href?: string;
  children: ReactNode;
  onAfterNavigate?: () => void;
}

/**
 * Navigates to `/contact#enquiry` from other pages, or smoothly scrolls to
 * `#enquiry` and focuses the Name field when already on `/contact`.
 */
export function EnquiryCtaLink({
  href = "/contact#enquiry",
  children,
  onClick,
  onAfterNavigate,
  ...rest
}: EnquiryCtaLinkProps) {
  const pathname = usePathname();
  const hasQuery = href.includes("?");

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (onClick) {
      onClick(event);
    }
    if (event.defaultPrevented) return;

    if (pathname === "/contact" && !hasQuery) {
      event.preventDefault();
      if (window.location.hash !== "#enquiry") {
        window.history.replaceState(null, "", "#enquiry");
      }
      scrollToEnquiryAndFocusName();
      if (onAfterNavigate) {
        onAfterNavigate();
      }
    }
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
