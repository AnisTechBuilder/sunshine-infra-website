"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import type { ProjectPhoto } from "@content/projects";

interface ProjectLightboxProps {
  projectTitle: string;
  photos: ProjectPhoto[];
}

export function ProjectLightbox({ projectTitle, photos }: ProjectLightboxProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) => (prev === null ? null : (prev + 1) % photos.length));
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {photos.map((photo, index) => (
          <figure key={`${photo.src}-${index}`} className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`Open photo ${index + 1} of ${projectTitle} in lightbox`}
              className="group relative aspect-[16/10] w-full bg-surface-container border border-outline-variant overflow-hidden text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-champagne-gold"
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                width={1600}
                height={1000}
                loading="lazy"
                sizes="(max-width: 768px) 100vw, 50vw"
                className="w-full h-full object-cover transition-transform duration-hover-reveal group-hover:scale-105"
              />
              <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 bg-matte-black/80 text-warm-ivory px-3 py-1.5 font-label text-label-sm uppercase">
                <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                View
              </span>
            </button>
            {photo.caption ? (
              <figcaption className="font-body text-body-sm text-on-surface-variant">
                {photo.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {activePhoto && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle} image lightbox`}
          className="fixed inset-0 z-50 bg-matte-black/95 text-warm-ivory flex flex-col justify-between p-4 sm:p-8"
        >
          <div className="flex items-center justify-between gap-4">
            <span className="font-label text-label-md uppercase text-champagne-gold">
              {projectTitle} — {(activeIndex ?? 0) + 1} / {photos.length}
            </span>
            <button
              type="button"
              aria-label="Close lightbox"
              onClick={() => setActiveIndex(null)}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold hover:text-champagne-gold"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex-1 flex items-center justify-center my-4">
            <div className="relative w-full max-w-5xl aspect-[16/10]">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4">
            <p className="font-body text-body-sm text-warm-ivory/90">
              {activePhoto.caption ?? activePhoto.alt}
            </p>
            {photos.length > 1 && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous image"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev - 1 + photos.length) % photos.length
                    )
                  }
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next image"
                  onClick={() =>
                    setActiveIndex((prev) =>
                      prev === null ? 0 : (prev + 1) % photos.length
                    )
                  }
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] border border-warm-ivory/40 hover:border-champagne-gold"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
