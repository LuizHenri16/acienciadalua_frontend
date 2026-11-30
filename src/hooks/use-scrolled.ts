"use client";

import { useEffect, useRef, useState } from "react";

export function useScrolled(threshold = 40): boolean {
  const [isScrolled, setIsScrolled] = useState(false);
  const scrolledRef = useRef(false);

  useEffect(() => {
    let frame = 0;

    const update = () => {
      frame = 0;
      const scrolled = window.scrollY > threshold;
      if (scrolled !== scrolledRef.current) {
        scrolledRef.current = scrolled;
        setIsScrolled(scrolled);
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
    };
  }, [threshold]);

  return isScrolled;
}
