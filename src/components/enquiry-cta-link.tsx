"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from "react";

export function scrollToInquiryAndFocusName(targetId: "inquiry" | "enquiry" = "inquiry") {
  const section =
    document.getElementById(targetId) ??
    document.getElementById("inquiry") ??
    document.getElementById("enquiry");
  if (section) {
    section.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  const nameInput = document.getElementById("enquiry-name") as HTMLInputElement | null;
  if (nameInput) {
    window.setTimeout(() => {
      nameInput.focus({ preventScroll: true });
    }, 300);
  }
}

interface EnquiryCtaLinkProps
  extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> {
  href?: string;
  children: ReactNode;
  onAfterNavigate?: () => void;
}

/**
 * Scrolls smoothly to `#inquiry` when on `/` (or `#enquiry` when on `/contact`),
 * otherwise navigates directly to `/#inquiry` (or `/contact#enquiry`).
 */
export function EnquiryCtaLink({
  href = "/#inquiry",
  children,
  onClick,
  onAfterNavigate,
  ...rest
}: EnquiryCtaLinkProps) {
  const pathname = usePathname();
  const hasQuery = href.includes("?");
  const targetsHomeInquiry = href === "/#inquiry" || href === "#inquiry";
  const targetsContactEnquiry = href === "/contact#enquiry" || href === "#enquiry";

  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    if (onClick) {
      onClick(event);
    }
    if (event.defaultPrevented) return;

    if (pathname === "/" && targetsHomeInquiry && !hasQuery) {
      event.preventDefault();
      if (window.location.hash !== "#inquiry") {
        window.history.replaceState(null, "", "#inquiry");
      }
      scrollToInquiryAndFocusName("inquiry");
      onAfterNavigate?.();
    } else if (pathname === "/contact" && targetsContactEnquiry && !hasQuery) {
      event.preventDefault();
      if (window.location.hash !== "#enquiry") {
        window.history.replaceState(null, "", "#enquiry");
      }
      scrollToInquiryAndFocusName("enquiry");
      onAfterNavigate?.();
    }
  }

  return (
    <Link href={href} onClick={handleClick} {...rest}>
      {children}
    </Link>
  );
}
