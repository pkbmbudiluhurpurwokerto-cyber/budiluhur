"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Scroll-triggered entrance reveal (fade + translate + subtle blur clear).
 * Uses IntersectionObserver + GPU-composited transform/opacity only.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  direction = "up",
  style,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  direction?: "up" | "down" | "left" | "right" | "scale" | "mask" | "blur";
  style?: CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`motion-reveal motion-${direction} ${
        visible ? "is-visible" : ""
      } ${className}`}
      style={{
        ...style,
        transitionDelay: `${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Animated numeric counter triggered once when scrolled into view.
 */
export function CountUp({
  value,
  duration = 1200,
  suffix = "",
  className = "",
}: {
  value: number;
  duration?: number;
  suffix?: string;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState<number>(value);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      setDisplay(value);
      return;
    }

    let frame = 0;
    let started = false;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!started && entries.some((e) => e.isIntersecting)) {
          started = true;
          observer.disconnect();
          const startTime = performance.now();
          const tick = (now: number) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            // easeOutExpo
            const eased =
              progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
            setDisplay(Math.round(eased * value));
            if (progress < 1) {
              frame = requestAnimationFrame(tick);
            }
          };
          setDisplay(0);
          frame = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.25 },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      if (frame) cancelAnimationFrame(frame);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={className}>
      {display}
      {suffix}
    </span>
  );
}

/**
 * Interactive card with subtle cursor-tracked radial spotlight glow.
 */
export function SpotlightCard({
  children,
  className = "",
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  const handleMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    event.currentTarget.style.setProperty("--mx", `${x}%`);
    event.currentTarget.style.setProperty("--my", `${y}%`);
  };

  return (
    <div
      className={`spotlight-card ${className}`}
      style={style}
      onMouseMove={handleMove}
    >
      {children}
    </div>
  );
}

/**
 * Ultra-thin scroll progress bar anchored below the sticky header.
 */
export function ScrollProgress() {
  const [ratio, setRatio] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;

    const update = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setRatio(docHeight > 0 ? Math.min(Math.max(scrollTop / docHeight, 0), 1) : 0);
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div
      className="scroll-progress"
      aria-hidden="true"
      style={{ transform: `scaleX(${ratio})` }}
    />
  );
}

/**
 * Subtle scroll-linked parallax backdrop for the atmospheric hero image.
 */
export function HeroParallax({
  src,
  alt,
}: {
  src: string;
  alt: string;
}) {
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (prefersReducedMotion()) return;
    let raf = 0;

    const update = () => {
      const el = imgRef.current;
      if (el) {
        const y = Math.min(window.scrollY, 900);
        const shift = y * 0.22;
        const scale = 1.05 + y * 0.00012;
        el.style.transform = `translate3d(0, ${shift}px, 0) scale(${scale})`;
      }
      raf = 0;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    /* eslint-disable-next-line @next/next/no-img-element */
    <img
      ref={imgRef}
      src={src}
      alt={alt}
      className="hero-photo"
      fetchPriority="high"
    />
  );
}

/**
 * Atmospheric hero action pill (mirrors modern command pill UX) with real NPSN copy.
 */
export function CopyNpsnBar({
  npsn,
  ctaHref,
  ctaLabel,
}: {
  npsn: string;
  ctaHref: string;
  ctaLabel: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(npsn);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="hero-command-bar">
      <div className="hero-command-text">
        <span className="hero-command-prompt" aria-hidden="true">
          #
        </span>
        <span className="mono">NPSN {npsn}</span>
      </div>
      <div className="hero-command-actions">
        <button
          type="button"
          className="hero-copy-btn"
          onClick={handleCopy}
          aria-label={`Salin NPSN ${npsn}`}
        >
          {copied ? "✓ Disalin" : "Salin"}
        </button>
        <a href={ctaHref} className="btn hero-command-cta">
          {ctaLabel} →
        </a>
      </div>
    </div>
  );
}

/**
 * Letter wave text effect (SSR-safe & reduced-motion friendly).
 */
export function LetterWave({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  return (
    <span className={`letter-wave ${className}`} aria-label={text}>
      {Array.from(text).map((char, index) => (
        <span
          aria-hidden="true"
          key={`${char}-${index}`}
          style={{ "--letter-index": index } as CSSProperties}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </span>
  );
}

/**
 * Text morphing effect (SSR-safe & reduced-motion friendly).
 */
export function TextMorph({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const [displayText, setDisplayText] = useState(text);
  const [morphing, setMorphing] = useState(false);

  useEffect(() => {
    if (text === displayText) return;
    if (prefersReducedMotion()) {
      setDisplayText(text);
      setMorphing(false);
      return;
    }

    setMorphing(true);
    const timeout = window.setTimeout(() => {
      setDisplayText(text);
      setMorphing(false);
    }, 180);

    return () => window.clearTimeout(timeout);
  }, [text, displayText]);

  return (
    <span className={`text-morph ${morphing ? "is-morphing" : ""} ${className}`}>
      {displayText}
    </span>
  );
}
