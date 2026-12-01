"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Fades its content up into place the first time it scrolls into view.
 *
 * For the landing page's sections: the page reads as one story told in order
 * rather than everything at once. `delay` staggers siblings (a grid of cards
 * arriving one after another). It runs once; scrolling back up does not replay
 * it.
 *
 * Visible by default. The content is only tucked away once the script is
 * running and has seen that it starts below the fold, so a slow connection,
 * a blocked script or a search engine always gets the whole page, never a gap.
 * Under reduced motion the global rule makes the fade instant.
 */
type Phase = "still" | "waiting" | "in";

export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "li" | "section" | "article";
}) {
  const ref = useRef<HTMLElement | null>(null);
  const [phase, setPhase] = useState<Phase>("still");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((e) => e.isIntersecting);
        if (!seen) {
          seen = true;
          // Already on screen when the page loaded: leave it exactly as it is.
          if (visible) {
            io.disconnect();
            return;
          }
          setPhase("waiting");
          return;
        }
        if (visible) {
          setPhase("in");
          io.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const motion =
    phase === "still"
      ? ""
      : `transition-[opacity,transform] duration-700 ease-[var(--ease-flow)] ${
          phase === "in" ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
        }`;

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        ref.current = el;
      }}
      style={phase === "in" ? { transitionDelay: `${delay}ms` } : undefined}
      className={`${motion} ${className}`}
    >
      {children}
    </Tag>
  );
}
