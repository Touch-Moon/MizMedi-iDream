"use client";

import { useEffect, useRef } from "react";

export function useInViewClass<T extends HTMLElement>(
  visibleClassName: string,
  threshold = 0.4,
) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const target = ref.current;
    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            target.classList.add(visibleClassName);
          } else {
            target.classList.remove(visibleClassName);
          }
        }
      },
      { threshold },
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [threshold, visibleClassName]);

  return ref;
}

