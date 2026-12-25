"use client";

import * as React from "react";
import { motion } from "motion/react";

const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface MaskedRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Calm masked editorial reveal adapted from the studio's visual reference.
 * Respects MotionConfig reducedMotion="user" and runs once on mount.
 */
export function MaskedReveal({ children, delay = 0, className }: MaskedRevealProps) {
  return (
    <span className={`block overflow-hidden ${className ?? ""}`}>
      <motion.span
        className="block"
        initial={{ y: "105%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{
          duration: 0.72,
          delay,
          ease: EDITORIAL_EASE,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function CalmFade({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}
