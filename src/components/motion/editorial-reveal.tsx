"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
  type MotionValue,
} from "motion/react";
import { cn } from "@/lib/utils";

export const EDITORIAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * 21st.dev offscreen canvas monochrome grain overlay (no mix-blend-mode overhead).
 * Mount outside scaled media so transforms never enlarge the speckle.
 */
export function FilmGrainOverlay({ opacity = 0.28 }: { opacity?: number }) {
  const ref = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    const side = Math.round(96 * dpr);
    const canvas = document.createElement("canvas");
    canvas.width = side;
    canvas.height = side;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const image = ctx.createImageData(side, side);
    for (let i = 0; i < image.data.length; i += 4) {
      const bright = Math.random() > 0.5;
      const v = bright ? 255 : 0;
      image.data[i] = v;
      image.data[i + 1] = v;
      image.data[i + 2] = v;
      image.data[i + 3] = Math.round(Math.random() * (bright ? 15 : 22));
    }
    ctx.putImageData(image, 0, 0);
    el.style.backgroundImage = `url(${canvas.toDataURL("image/png")})`;
    el.style.backgroundRepeat = "repeat";
    el.style.backgroundSize = `${side / dpr}px ${side / dpr}px`;
    el.style.imageRendering = "pixelated";
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[2]"
      style={{ opacity }}
    />
  );
}

/**
 * Masked editorial line rise — adapted from StoneHouseScrollHero.
 */
export function MaskedReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <span className={cn("v1-mask", className)}>
      <motion.span
        className="block"
        initial={{ y: "108%", opacity: 0.01 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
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
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Scroll-triggered subtle reveal for below-the-fold sections (once per element).
 */
export function ScrollReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  if (reduced) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.75, delay, ease: EDITORIAL_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * 21st.dev rolling-label pill button.
 */
export function RollingLinkButton({
  href,
  label,
  variant = "burgundy",
  className,
}: {
  href: string;
  label: string;
  variant?: "burgundy" | "cream" | "outlineLight" | "outlineDark";
  className?: string;
}) {
  const styles =
    variant === "burgundy"
      ? "bg-burgundy text-cream hover:bg-burgundy-soft shadow-[0_10px_28px_-12px_rgba(75,14,30,0.7)]"
      : variant === "cream"
        ? "bg-gradient-to-b from-[#fffdf8] to-[#f3e6d2] text-burgundy hover:from-white hover:to-[#ece0ca]"
        : variant === "outlineLight"
          ? "border border-cream/35 bg-white/[0.04] text-cream backdrop-blur-sm hover:border-cream hover:bg-white/[0.1]"
          : "border border-burgundy/40 bg-transparent text-burgundy hover:bg-burgundy hover:text-cream";

  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[14px] font-medium transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine",
        styles,
        className,
      )}
    >
      <span className="v1-roll-label">
        <span>{label}</span>
        <span aria-hidden="true">{label}</span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
      />
    </Link>
  );
}

/**
 * 21st.dev rotating circular badge CTA anchored in hero or quiet bands.
 */
export function RotatingBadgeCta({
  href,
  ringText = "VECTOR ONE · START ASSESSMENT · ",
  ariaLabel = "Start Business Assessment",
  tone = "light",
}: {
  href: string;
  ringText?: string;
  ariaLabel?: string;
  tone?: "light" | "dark";
}) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={cn(
        "group relative inline-flex h-[108px] w-[108px] items-center justify-center rounded-full border transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.05] lg:h-[120px] lg:w-[120px]",
        tone === "light"
          ? "border-cream/35 text-cream hover:border-cream/80"
          : "border-burgundy/35 text-burgundy hover:border-burgundy/80",
      )}
    >
      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        className="v1-spin-slow h-full w-full p-1"
      >
        <defs>
          <path
            id="v1-badge-circle"
            d="M 50,50 m -38,0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"
          />
        </defs>
        <text
          fill="currentColor"
          fontSize="7.4"
          fontWeight="500"
          letterSpacing="2.1"
        >
          <textPath href="#v1-badge-circle" textLength="236" lengthAdjust="spacing">
            {ringText}
          </textPath>
        </text>
      </svg>
      <ArrowDownRight
        aria-hidden="true"
        className="absolute h-5 w-5 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5 group-hover:translate-y-0.5"
      />
    </Link>
  );
}

/* --------------------------------------------------------------------------
 * Sticky Stacked "Window Pane" Showcase — adapted from StoneHouseScrollHero
 * -------------------------------------------------------------------------- */

export interface ShowcaseSlide {
  index: string;
  label: string;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  href: string;
  status: string;
  category: string;
}

const gentle = (t: number) => t * t * (3 - 2 * t);
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const risen = (s: number, i: number) => (i <= 0 ? 1 : gentle(clamp((s - (i - 1) - 0.22) / 0.58, 0, 1)));

function ShowcaseSheet({
  slide,
  idx,
  total,
  stepValue,
}: {
  slide: ShowcaseSlide;
  idx: number;
  total: number;
  stepValue: MotionValue<number>;
}) {
  const isLast = idx === total - 1;
  const wrapperY = useTransform(stepValue, (s) => {
    const up = (1 - risen(s, idx)) * 100;
    const recede = isLast ? 0 : risen(s, idx + 1) * 12;
    return `${up - recede}%`;
  });
  const imageY = useTransform(stepValue, (s) => `${-(1 - risen(s, idx)) * 48}%`);
  const imageScale = useTransform(stepValue, (s) => 1.09 - 0.09 * risen(s, idx));
  const shadeOpacity = useTransform(stepValue, (s) => (isLast ? 0 : risen(s, idx + 1) * 0.52));

  return (
    <motion.div
      style={{ y: wrapperY, zIndex: idx + 1 }}
      className="absolute inset-0 overflow-hidden bg-espresso"
    >
      <motion.div
        style={{ y: imageY, scale: imageScale }}
        className="relative h-full w-full"
      >
        <Image
          src={slide.imageSrc}
          alt={slide.imageAlt}
          fill
          sizes="(max-width: 900px) 100vw, 58vw"
          className="object-cover"
        />
      </motion.div>
      <motion.div
        aria-hidden="true"
        style={{ opacity: shadeOpacity }}
        className="pointer-events-none absolute inset-0 bg-[#0d0a09]"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-espresso/85 via-espresso/30 to-transparent" />
      <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-espresso/75 px-3 py-1 text-[11px] font-medium text-cream backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-pine" aria-hidden="true" />
          {slide.status}
        </span>
        <span className="text-[11px] font-medium tracking-[0.08em] text-cream/80 uppercase">
          {slide.category}
        </span>
      </div>
    </motion.div>
  );
}

export function StickyMethodShowcase({ slides }: { slides: ShowcaseSlide[] }) {
  const reduced = useReducedMotion();
  const trackRef = React.useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 170,
    damping: 32,
    mass: 0.4,
    restDelta: 0.0004,
  });

  const stepValue = useTransform(smooth, (v) => v * Math.max(1, slides.length - 1));
  const [activeIdx, setActiveIdx] = React.useState(0);

  useMotionValueEvent(stepValue, "change", (s) => {
    const next = clamp(Math.floor(s + 0.48), 0, slides.length - 1);
    setActiveIdx((prev) => (prev === next ? prev : next));
  });

  if (reduced) {
    return (
      <div className="grid gap-10 md:grid-cols-2">
        {slides.map((slide) => (
          <figure key={slide.index} className="space-y-4">
            <div className="relative aspect-[16/10] overflow-hidden rounded-[12px] bg-espresso">
              <Image
                src={slide.imageSrc}
                alt={slide.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
            </div>
            <figcaption className="space-y-1.5">
              <p className="text-xs font-medium text-pine">
                {slide.index} / {slide.category}
              </p>
              <h3 className="font-serif text-2xl text-cream">{slide.title}</h3>
              <p className="text-sm leading-relaxed text-cream/70">{slide.description}</p>
            </figcaption>
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={trackRef}
      style={{ height: `calc(100svh + ${Math.max(1, slides.length - 1) * 78}svh)` }}
      className="relative"
    >
      <div className="sticky top-0 flex h-[100svh] items-center py-10 md:py-16">
        <div className="mx-auto grid w-full max-w-[1320px] items-center gap-8 px-5 md:px-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-7">
            <div className="relative h-[40svh] min-h-[280px] w-full overflow-hidden rounded-[14px] border border-cream/10 bg-espresso shadow-[0_32px_90px_-30px_rgba(0,0,0,0.8)] lg:h-[min(68svh,520px)]">
              {slides.map((slide, idx) => (
                <ShowcaseSheet
                  key={slide.index}
                  slide={slide}
                  idx={idx}
                  total={slides.length}
                  stepValue={stepValue}
                />
              ))}
            </div>
          </div>

          <div className="flex flex-col justify-center lg:col-span-5">
            <p className="text-[11px] font-medium tracking-[0.18em] text-pine uppercase">
              Studio lens · scroll to explore
            </p>

            <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2 lg:mt-7 lg:flex lg:flex-col lg:gap-1">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <li
                    key={slide.index}
                    aria-current={isActive ? "step" : undefined}
                    className={cn(
                      "flex items-baseline gap-3 py-1 transition-all duration-500",
                      isActive ? "text-cream" : "text-cream/28",
                    )}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.14em] tabular-nums text-pine/80">
                      {slide.index}
                    </span>
                    <span className="font-serif text-[1.5rem] leading-[1.12] sm:text-[2.1rem] lg:text-[2.6rem]">
                      {slide.label}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 grid min-h-[118px] lg:mt-8" aria-live="polite">
              {slides.map((slide, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <div
                    key={slide.index}
                    aria-hidden={!isActive}
                    className={cn(
                      "col-start-1 row-start-1 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                      isActive
                        ? "pointer-events-auto translate-y-0 opacity-100 delay-100"
                        : "pointer-events-none translate-y-2.5 opacity-0",
                    )}
                  >
                    <p className="max-w-[38ch] text-sm leading-relaxed text-cream/72 sm:text-[15px]">
                      {slide.description}
                    </p>
                    <Link
                      href={slide.href}
                      className="v1-hairline mt-4 text-sm font-medium text-cream"
                    >
                      Inspect this concept
                      <ArrowRight className="h-3.5 w-3.5 text-pine" aria-hidden="true" />
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
