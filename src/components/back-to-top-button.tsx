"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTopButton() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    function checkScroll() {
      const isLongPage = document.documentElement.scrollHeight > window.innerHeight * 1.4;
      setVisible(isLongPage && window.scrollY > 420);
    }
    checkScroll();
    window.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-20 right-4 md:bottom-24 md:right-6 z-40 inline-flex items-center gap-2 min-h-[44px] bg-warm-ivory text-on-surface border border-champagne-gold px-3.5 py-2 font-label text-label-sm uppercase shadow-sm transition-colors duration-state-change hover:bg-champagne-gold hover:text-on-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-champagne-gold"
    >
      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
      <span className="hidden sm:inline">Back to top</span>
    </button>
  );
}
