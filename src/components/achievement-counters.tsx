"use client";

import { useEffect, useRef, useState } from "react";
import {
  ACHIEVEMENT_COUNTERS,
  SHOW_COUNTERS,
  type AchievementCounter,
} from "@content/counters";

function CounterNumber({
  target,
  suffix,
  shouldAnimate,
}: {
  target: number;
  suffix: string;
  shouldAnimate: boolean;
}) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!shouldAnimate) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDisplayValue(target);
      return;
    }

    let rafId = 0;
    const durationMs = 900;
    const startTime = performance.now();

    function step(now: number) {
      const progress = Math.min((now - startTime) / durationMs, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(eased * target));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    }

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [target, shouldAnimate]);

  return (
    <span className="font-display text-[clamp(2rem,4vw,3rem)] leading-none text-on-surface tabular-nums">
      {displayValue}
      <span className="text-antique-gold">{suffix}</span>
    </span>
  );
}

export function AchievementCounters() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [inView, setInView] = useState(false);

  const visibleCounters = ACHIEVEMENT_COUNTERS.filter(
    (item): item is AchievementCounter & { value: number } =>
      typeof item.value === "number" && Number.isFinite(item.value)
  );

  const isEnabled = SHOW_COUNTERS && visibleCounters.length > 0;

  useEffect(() => {
    if (!isEnabled || !sectionRef.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, [isEnabled]);

  // Built and ready; stays hidden until SHOW_COUNTERS is true and verified numbers are supplied
  if (!isEnabled) {
    return null;
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Practice achievements"
      className="bg-sand-linen border-y border-outline-variant py-12 md:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-page-margin-mobile md:px-page-margin">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 md:gap-10">
          {visibleCounters.map((counter) => (
            <div
              key={counter.id}
              className="flex flex-col gap-2 border-t-2 border-champagne-gold pt-5"
            >
              <CounterNumber
                target={counter.value}
                suffix={counter.suffix}
                shouldAnimate={inView}
              />
              <span className="font-label text-label-sm uppercase text-on-surface-variant">
                {counter.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
