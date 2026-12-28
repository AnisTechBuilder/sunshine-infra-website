"use client";

import { useState } from "react";
import { Building2 } from "lucide-react";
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
 * Displays a project photograph (local asset or Google Drive direct link),
 * retries the alternate Google Drive endpoint once on error, and falls back
 * cleanly to a neutral placeholder panel if the image cannot be loaded.
 */
export function ProjectImage({
  src,
  rawUrl,
  alt,
  width = 1600,
  height = 1200,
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
    return (
      <div
        role="img"
        aria-label={`${alt} (image unavailable)`}
        className="w-full h-full bg-sand-linen flex flex-col items-center justify-center gap-2 p-6 text-center text-on-surface-variant"
      >
        <Building2 className="w-8 h-8 text-champagne-gold" aria-hidden="true" />
        <span className="font-label text-label-sm uppercase tracking-wider">
          Project Image Unavailable
        </span>
      </div>
    );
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
