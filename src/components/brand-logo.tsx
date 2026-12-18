import Image from "next/image";
import { SITE_META } from "@content/site-content";

interface BrandLogoProps {
  variant?: "primary" | "light";
  size?: "header" | "header-compact" | "footer";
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
      ? "h-12 md:h-16 w-auto max-w-[210px]"
      : size === "header-compact"
      ? "h-10 md:h-12 w-auto max-w-[175px]"
      : "h-12 md:h-16 w-auto max-w-[200px]";

  return (
    <Image
      src={src}
      alt={decorative ? "" : SITE_META.fullBrandTitle}
      width={512}
      height={219}
      priority={size !== "footer"}
      aria-hidden={decorative ? true : undefined}
      className={`${sizeClass} object-contain select-none transition-all duration-300`}
    />
  );
}
