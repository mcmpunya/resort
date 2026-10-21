"use client";

import { motion, useInView, type Variants } from "framer-motion";
import React, { useRef } from "react";

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 28 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] },
  }),
};

/** Scroll-triggered fade-up wrapper */
export function Reveal({
  children,
  delay = 0,
  className,
  once = true,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  once?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once, margin: "-80px" });
  return (
    <motion.div
      ref={ref}
      variants={fadeUp}
      custom={delay}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Section heading block with eyebrow + title */
export function SectionHeading({
  eyebrow,
  title,
  sub,
  align = "center",
}: {
  eyebrow: string;
  title: string;
  sub?: string;
  align?: "center" | "left";
}) {
  return (
    <Reveal className={align === "center" ? "text-center" : "text-left"}>
      <div
        className={`inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-gold ${
          align === "center" ? "justify-center" : ""
        }`}
      >
        <span className="inline-block h-px w-8 bg-gold/60" />
        {eyebrow}
        <span className="inline-block h-px w-8 bg-gold/60" />
      </div>
      <h2 className="font-heading mt-3 text-3xl md:text-4xl lg:text-[2.75rem] leading-tight font-semibold">
        {title}
      </h2>
      {sub && (
        <p className={`mt-3 text-muted-foreground md:text-lg max-w-2xl ${align === "center" ? "mx-auto" : ""}`}>
          {sub}
        </p>
      )}
    </Reveal>
  );
}

/** Animated number counter */
export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = "",
  className,
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const [display, setDisplay] = React.useState(0);

  React.useEffect(() => {
    if (!inView) return;
    const duration = 1600;
    const start = performance.now();
    let raf: number;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(value * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value]);

  return (
    <span ref={ref} className={className}>
      {display.toLocaleString("en-MY", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })}
      {suffix}
    </span>
  );
}

/** Star rating display (interactive optional) */
export function StarRating({
  rating,
  size = 16,
  interactive = false,
  onChange,
}: {
  rating: number;
  size?: number;
  interactive?: boolean;
  onChange?: (r: number) => void;
}) {
  const [hover, setHover] = React.useState(0);
  const shown = hover || rating;
  return (
    <div className="inline-flex items-center gap-0.5" role="img" aria-label={`${rating} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= Math.round(shown);
        const partial = !filled && i - 1 < shown;
        const Star = (
          <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            className={interactive ? "cursor-pointer transition-transform hover:scale-125" : ""}
            onMouseEnter={interactive ? () => setHover(i) : undefined}
            onMouseLeave={interactive ? () => setHover(0) : undefined}
            onClick={interactive ? () => onChange?.(i) : undefined}
            aria-hidden
          >
            <defs>
              <linearGradient id={`half-${i}`}>
                <stop offset="50%" stopColor="var(--gold)" />
                <stop offset="50%" stopColor="transparent" />
              </linearGradient>
            </defs>
            <path
              d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"
              fill={filled ? "var(--gold)" : partial ? `url(#half-${i})` : "none"}
              stroke={filled || partial ? "var(--gold)" : "var(--muted-foreground)"}
              strokeWidth={1.2}
            />
          </svg>
        );
        return interactive ? (
          <span key={i} className="p-0.5">
            {Star}
          </span>
        ) : (
          <span key={i}>{Star}</span>
        );
      })}
    </div>
  );
}

/** Floating decorative leaves */
export function FloatingLeaves({ count = 6 }: { count?: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute text-gold/20"
          style={{
            left: `${8 + i * 15}%`,
            top: `${10 + ((i * 23) % 70)}%`,
          }}
          animate={{
            y: [0, -18, 0],
            rotate: [0, 12, -8, 0],
            opacity: [0.35, 0.7, 0.35],
          }}
          transition={{
            duration: 7 + (i % 4) * 2,
            repeat: Infinity,
            delay: i * 0.9,
            ease: "easeInOut",
          }}
        >
          <svg width={18 + (i % 3) * 8} height={18 + (i % 3) * 8} viewBox="0 0 24 24" fill="currentColor">
            <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66l.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
