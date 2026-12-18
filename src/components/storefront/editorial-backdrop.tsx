"use client";

import { motion, useReducedMotion } from "motion/react";

/**
 * Subtle decorative backdrop inspired by crystal facets and artisanal zari motifs.
 * Respects prefers-reduced-motion and never interferes with pointer events or contrast.
 */
export function EditorialBackdrop() {
  const prefersReduced = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Soft warm champagne ambient halo */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.08, 1],
                opacity: [0.45, 0.7, 0.45],
              }
        }
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut",
        }}
        className="absolute -right-24 -top-24 h-[440px] w-[440px] rounded-full bg-champagne/10 blur-3xl"
      />

      {/* Secondary soft alabaster-gold glow */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                scale: [1, 1.06, 1],
                opacity: [0.3, 0.55, 0.3],
              }
        }
        transition={{
          duration: 13,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1.5,
        }}
        className="absolute -bottom-28 left-1/4 h-[360px] w-[360px] rounded-full bg-champagne/8 blur-3xl"
      />

      {/* Floating Faceted Diamond Motif (Top Right) */}
      <motion.svg
        viewBox="0 0 120 120"
        fill="none"
        animate={
          prefersReduced
            ? undefined
            : {
                y: [-6, 8, -6],
                rotate: [0, 4, 0],
                opacity: [0.18, 0.34, 0.18],
              }
        }
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute right-[8%] top-12 hidden h-28 w-28 text-champagne lg:block"
      >
        <polygon
          points="60,6 114,60 60,114 6,60"
          stroke="currentColor"
          strokeWidth="0.9"
        />
        <polygon
          points="60,22 98,60 60,98 22,60"
          stroke="currentColor"
          strokeWidth="0.6"
        />
        <line
          x1="60"
          y1="6"
          x2="60"
          y2="114"
          stroke="currentColor"
          strokeWidth="0.5"
        />
        <line
          x1="6"
          y1="60"
          x2="114"
          y2="60"
          stroke="currentColor"
          strokeWidth="0.5"
        />
      </motion.svg>

      {/* Floating Zari Diamond Accent (Bottom Left) */}
      <motion.svg
        viewBox="0 0 80 80"
        fill="none"
        animate={
          prefersReduced
            ? undefined
            : {
                y: [5, -7, 5],
                rotate: [0, -5, 0],
                opacity: [0.14, 0.28, 0.14],
              }
        }
        transition={{
          duration: 9.5,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 1,
        }}
        className="absolute bottom-10 left-[4%] hidden h-16 w-16 text-champagne md:block"
      >
        <polygon
          points="40,4 76,40 40,76 4,40"
          stroke="currentColor"
          strokeWidth="1"
        />
        <circle cx="40" cy="40" r="8" stroke="currentColor" strokeWidth="0.8" />
      </motion.svg>
    </div>
  );
}
