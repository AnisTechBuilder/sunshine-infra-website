"use client";

import { useState } from "react";
import { getFallbackDrivePhotoUrl } from "@/lib/drive-image";

interface ProjectImageProps {
  src: string;
  rawUrl?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  priority?: boolean;
}

/**
 * Displays a project photograph (optimised WebP asset or Google Drive direct link)
 * with explicit dimensions and lazy loading.
 */
export function ProjectImage({
  src,
  rawUrl,
  alt,
  width = 1536,
  height = 1152,
  className = "w-full h-full object-cover",
  priority = false,
}: ProjectImageProps) {
  const alternateSrc = rawUrl ? getFallbackDrivePhotoUrl(rawUrl) : null;
  const [currentSrc, setCurrentSrc] = useState(src);
  const [triedAlternate, setTriedAlternate] = useState(false);
  const [failed, setFailed] = useState(!src);

  function handleError() {
    if (!triedAlternate && alternateSrc && alternateSrc !== currentSrc) {
      setTriedAlternate(true);
      setCurrentSrc(alternateSrc);
      return;
    }
    setFailed(true);
  }

  if (failed) {
    return null;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={currentSrc}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={handleError}
      className={className}
    />
  );
}
