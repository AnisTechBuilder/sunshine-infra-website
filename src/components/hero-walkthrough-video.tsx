"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { HOME_CONTENT } from "@content/site-content";

export function HeroWalkthroughVideo() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileQuery = window.matchMedia("(max-width: 767px)");

    function syncMotion() {
      setPrefersReducedMotion(motionQuery.matches);
    }
    function syncViewport() {
      setIsMobileViewport(mobileQuery.matches);
    }

    syncMotion();
    syncViewport();

    motionQuery.addEventListener("change", syncMotion);
    mobileQuery.addEventListener("change", syncViewport);

    // Lazy-load video after initial first-paint so hero poster renders immediately
    let idleId: number | undefined;
    let timerId: ReturnType<typeof setTimeout> | undefined;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof winWithIdle.requestIdleCallback === "function") {
      idleId = winWithIdle.requestIdleCallback(() => setShouldLoadVideo(true), { timeout: 900 });
    } else {
      timerId = globalThis.setTimeout(() => setShouldLoadVideo(true), 250);
    }

    return () => {
      motionQuery.removeEventListener("change", syncMotion);
      mobileQuery.removeEventListener("change", syncViewport);
      if (idleId !== undefined && typeof winWithIdle.cancelIdleCallback === "function") {
        winWithIdle.cancelIdleCallback(idleId);
      }
      if (timerId !== undefined) {
        globalThis.clearTimeout(timerId);
      }
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || !shouldLoadVideo) return;

    if (isPaused) {
      video.pause();
      return;
    }

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Autoplay blocked by browser/device policy: fall back cleanly to paused poster state
        setIsPaused(true);
      });
    }
  }, [prefersReducedMotion, shouldLoadVideo, isMobileViewport, isPaused]);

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

  const videoSrc = isMobileViewport
    ? HOME_CONTENT.hero.videoMobile
    : HOME_CONTENT.hero.videoDesktop;

  return (
    <>
      {/* Immediate first-paint poster fallback */}
      <Image
        src={HOME_CONTENT.hero.image}
        alt={HOME_CONTENT.hero.imageAlt}
        width={1920}
        height={1080}
        priority
        sizes="100vw"
        className="absolute inset-0 w-full h-full object-cover"
      />

      {/* Lazy-mounted walkthrough video (disabled when prefers-reduced-motion is active) */}
      {!prefersReducedMotion && shouldLoadVideo && (
        <video
          ref={videoRef}
          key={videoSrc}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          poster={HOME_CONTENT.hero.image}
          aria-hidden="true"
          onCanPlay={() => setVideoReady(true)}
          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
            videoReady && !isPaused ? "opacity-100" : "opacity-0"
          }`}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}

      {/* Soft dark gradient overlay for WCAG AA headline & button contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-matte-black/85 via-matte-black/60 to-matte-black/45"
      />

      {/* Dev-only placeholder video label */}
      {process.env.NODE_ENV === "development" && (
        <div className="absolute top-24 left-6 md:left-16 z-20 px-3 py-1.5 bg-matte-black/80 border border-champagne-gold/70">
          <span className="font-label text-label-sm uppercase text-warm-ivory">
            PLACEHOLDER VIDEO
          </span>
        </div>
      )}

      {/* Accessible Pause / Play toggle */}
      {!prefersReducedMotion && (
        <div className="absolute top-24 right-6 md:right-16 z-20">
          <button
            type="button"
            onClick={handleTogglePlayback}
            aria-pressed={isPaused}
            aria-label={isPaused ? "Play background video" : "Pause background video"}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 bg-matte-black/75 text-warm-ivory border border-warm-ivory/40 font-label text-label-sm uppercase transition-colors duration-state-change hover:border-champagne-gold hover:text-champagne-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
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
