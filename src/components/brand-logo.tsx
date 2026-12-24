import Image from "next/image";
import { SITE_META } from "@content/site-content";

interface BrandLogoProps {
  variant?: "primary" | "light";
  size?: "header" | "footer";
  decorative?: boolean;
}

export function BrandLogo({
  variant = "primary",
  size = "header",
  decorative = false,
}: BrandLogoProps) {
  const src =
    variant === "light"
      ? "/brand/sunshine-infra-logo-light.svg"
      : "/brand/sunshine-infra-logo.svg";

  // Native aspect ratio of trimmed logo is 1754 x 750 (~2.339 : 1)
  const sizeClass =
    size === "footer"
      ? "h-12 md:h-14 w-auto max-w-[220px]"
      : "h-11 sm:h-12 md:h-14 w-auto max-w-[220px]";

  return (
    <Image
      src={src}
      alt={decorative ? "" : SITE_META.fullBrandTitle}
      width={512}
      height={219}
      priority={size === "header"}
      aria-hidden={decorative ? true : undefined}
      className={`${sizeClass} object-contain select-none`}
    />
  );
}
