"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { HOME_CONTENT } from "@content/site-content";

export function HeroWalkthroughVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    function syncMotion() {
      setPrefersReducedMotion(motionQuery.matches);
    }
    syncMotion();
    motionQuery.addEventListener("change", syncMotion);
    return () => motionQuery.removeEventListener("change", syncMotion);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion) return;

    if (isPaused) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        setIsPaused(true);
      });
    }
  }, [prefersReducedMotion, isPaused]);

  function handleTogglePlayback() {
    const video = videoRef.current;
    if (!video) {
      setIsPaused((prev) => !prev);
      return;
    }
    if (video.paused) {
      video
        .play()
        .then(() => setIsPaused(false))
        .catch(() => setIsPaused(true));
    } else {
      video.pause();
      setIsPaused(true);
    }
  }

  return (
    <>
      {prefersReducedMotion ? (
        <Image
          src={HOME_CONTENT.hero.image}
          alt={HOME_CONTENT.hero.imageAlt}
          width={1344}
          height={756}
          priority
          sizes="100vw"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
      ) : (
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={HOME_CONTENT.hero.poster}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        >
          <source
            src={HOME_CONTENT.hero.videoMobile}
            type="video/mp4"
            media="(max-width: 767px)"
          />
          <source src={HOME_CONTENT.hero.videoDesktop} type="video/mp4" />
        </video>
      )}

      {/* Dark scrim overlay so headline, eyebrow, subtitle, and CTAs stand out clearly */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-matte-black/85 via-matte-black/60 to-matte-black/45"
      />

      {/* Keyboard-accessible Pause / Play toggle */}
      {!prefersReducedMotion && (
        <div className="absolute top-24 right-4 sm:right-6 md:right-16 z-20">
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-pressed={isPaused}
            aria-label={isPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-matte-black/80 text-warm-ivory border border-warm-ivory/50 font-label text-label-sm uppercase transition-colors duration-state-change hover:border-champagne-gold hover:text-champagne-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
          >
            {isPaused ? (
              <>
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Play video</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Pause video</span>
              </>
            )}
          </button>
        </div>
      )}
    </>
  );
}
