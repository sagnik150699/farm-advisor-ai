'use client';

import { type PropsWithChildren, useRef, useEffect, useState } from 'react';
import { motion, useReducedMotion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';

import { cn } from '@/lib/utils';

/* ─────────────────────────── shared easing ─────────────────────────── */
const easeOut = [0.22, 1, 0.36, 1] as const;
const springPreset = { type: 'spring' as const, stiffness: 260, damping: 20 };

/* ══════════════════════════ MotionReveal ══════════════════════════ */
interface MotionRevealProps extends PropsWithChildren {
  className?: string;
  delay?: number;
  duration?: number;
  once?: boolean;
  amount?: number;
}

export function MotionReveal({
  children,
  className,
  delay = 0,
  duration = 0.6,
  once = true,
  amount = 0.2,
}: MotionRevealProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: reduceMotion ? 0.01 : duration, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionStagger ══════════════════════════ */
interface MotionStaggerProps extends PropsWithChildren {
  className?: string;
  delayChildren?: number;
  staggerChildren?: number;
  once?: boolean;
  amount?: number;
}

export function MotionStagger({
  children,
  className,
  delayChildren = 0,
  staggerChildren = 0.12,
  once = true,
  amount = 0.15,
}: MotionStaggerProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once, amount }}
      variants={
        reduceMotion
          ? { hidden: {}, visible: {} }
          : {
              hidden: {},
              visible: {
                transition: { delayChildren, staggerChildren },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionItem ══════════════════════════ */
interface MotionItemProps extends PropsWithChildren {
  className?: string;
}

export function MotionItem({ children, className }: MotionItemProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      variants={
        reduceMotion
          ? { hidden: { opacity: 1 }, visible: { opacity: 1 } }
          : {
              hidden: { opacity: 0, y: 24 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { duration: 0.55, ease: easeOut },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionHover ══════════════════════════ */
interface MotionHoverProps extends PropsWithChildren {
  className?: string;
}

export function MotionHover({ children, className }: MotionHoverProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={cn(className)}
      whileHover={reduceMotion ? undefined : { y: -6, scale: 1.01 }}
      whileTap={reduceMotion ? undefined : { y: -2, scale: 0.995 }}
      transition={springPreset}
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionScale ══════════════════════════
   Scales UP from a smaller size + fades in when it enters the viewport. */
interface MotionScaleProps extends PropsWithChildren {
  className?: string;
  delay?: number;
  once?: boolean;
}

export function MotionScale({ children, className, delay = 0, once = true }: MotionScaleProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.88 }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
      viewport={{ once, amount: 0.25 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.55, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionSlide ══════════════════════════
   Slides in from left or right. */
interface MotionSlideProps extends PropsWithChildren {
  className?: string;
  direction?: 'left' | 'right';
  delay?: number;
  once?: boolean;
}

export function MotionSlide({
  children,
  className,
  direction = 'left',
  delay = 0,
  once = true,
}: MotionSlideProps) {
  const reduceMotion = useReducedMotion();
  const xOffset = direction === 'left' ? -60 : 60;

  return (
    <motion.div
      className={className}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: xOffset }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
      viewport={{ once, amount: 0.2 }}
      transition={{ duration: reduceMotion ? 0.01 : 0.6, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionCounter ══════════════════════════
   Animated counting number (0 → target). */
interface MotionCounterProps {
  value: string;          // e.g. "18" or "24/7" — only numeric prefixes animated
  className?: string;
}

export function MotionCounter({ value, className }: MotionCounterProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.5 });
  const numericMatch = value.match(/^(\d+)/);
  const numericPart = numericMatch ? parseInt(numericMatch[1], 10) : null;
  const suffix = numericMatch ? value.slice(numericMatch[0].length) : value;

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { stiffness: 80, damping: 22 });
  // The real value is what the server renders, so the page reads correctly to
  // crawlers and without JavaScript. The count-up plays only for a counter
  // that is still below the screen when the page loads.
  const [display, setDisplay] = useState(value);
  const [counting, setCounting] = useState(false);

  useEffect(() => {
    if (numericPart === null || reduceMotion) {
      setDisplay(value);
      return;
    }
    const box = ref.current?.getBoundingClientRect();
    if (box && box.top > window.innerHeight) {
      setDisplay('0' + suffix);
      setCounting(true);
    } else {
      setDisplay(value);
    }
  }, [numericPart, reduceMotion, suffix, value]);

  useEffect(() => {
    if (counting && isInView && numericPart !== null) {
      motionValue.set(numericPart);
    }
  }, [counting, isInView, numericPart, motionValue]);

  useEffect(() => {
    if (!counting) return;
    const unsub = springValue.on('change', (v) => {
      setDisplay(Math.round(v) + suffix);
    });
    return unsub;
  }, [counting, springValue, suffix]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/* ══════════════════════════ MotionFloat ══════════════════════════
   Continuous gentle float/bob with configurable amplitude. */
interface MotionFloatProps extends PropsWithChildren {
  className?: string;
  amplitude?: number;
  duration?: number;
}

export function MotionFloat({
  children,
  className,
  amplitude = 8,
  duration = 4,
}: MotionFloatProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      animate={
        reduceMotion
          ? {}
          : {
              y: [0, -amplitude, 0],
            }
      }
      transition={
        reduceMotion
          ? {}
          : {
              y: {
                duration,
                repeat: Infinity,
                repeatType: 'loop' as const,
                ease: 'easeInOut',
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionGlow ══════════════════════════
   Pulsing glow effect on a wrapper element (CSS shadow). */
interface MotionGlowProps extends PropsWithChildren {
  className?: string;
  color?: string;
  intensity?: number;
}

export function MotionGlow({
  children,
  className,
  color = 'rgba(255,189,89,0.35)',
  intensity = 42,
}: MotionGlowProps) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      animate={
        reduceMotion
          ? {}
          : {
              boxShadow: [`0 0 0px ${color}`, `0 0 ${intensity}px ${color}`, `0 0 0px ${color}`],
            }
      }
      transition={
        reduceMotion
          ? {}
          : {
              boxShadow: { duration: 3, repeat: Infinity, repeatType: 'loop' as const, ease: 'easeInOut' },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionTilt ══════════════════════════
   Subtle 3D tilt following the mouse cursor inside the element. */
interface MotionTiltProps extends PropsWithChildren {
  className?: string;
  maxTilt?: number;
}

export function MotionTilt({ children, className, maxTilt = 6 }: MotionTiltProps) {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const smoothX = useSpring(rotateX, { stiffness: 150, damping: 20 });
  const smoothY = useSpring(rotateY, { stiffness: 150, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) / (rect.width / 2);
    const deltaY = (e.clientY - centerY) / (rect.height / 2);
    rotateY.set(deltaX * maxTilt);
    rotateX.set(-deltaY * maxTilt);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{
        rotateX: smoothX,
        rotateY: smoothY,
        transformPerspective: 800,
        transformStyle: 'preserve-3d',
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </motion.div>
  );
}

/* ══════════════════════════ MotionTextReveal ══════════════════════════
   Letters/words cascade in one at a time. */
interface MotionTextRevealProps {
  text: string;
  className?: string;
  mode?: 'word' | 'char';
  staggerDelay?: number;
}

export function MotionTextReveal({
  text,
  className,
  mode = 'word',
  staggerDelay = 0.04,
}: MotionTextRevealProps) {
  const reduceMotion = useReducedMotion();
  const parts = mode === 'word' ? text.split(' ') : text.split('');

  if (reduceMotion) {
    return <span className={className}>{text}</span>;
  }

  // Key on `text` so a language switch remounts the cascade and the
  // viewport-once animation re-runs cleanly. Without this, the inner
  // word/char spans get new keys (because they're keyed by their content)
  // and remount in `hidden` state while the parent's `whileInView` has
  // already fired, leaving the new translation invisible.
  return (
    <motion.span
      key={text}
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: staggerDelay } },
      }}
      aria-label={text}
    >
      {parts.map((part, i) => (
        <motion.span
          key={`${part}-${i}`}
          className="inline-block"
          style={mode === 'word' ? { marginRight: '0.28em' } : {}}
          variants={{
            hidden: { opacity: 0, y: 16 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.4, ease: easeOut },
            },
          }}
        >
          {part}
        </motion.span>
      ))}
    </motion.span>
  );
}

/* ══════════════════════════ MotionShimmer ══════════════════════════
   Adds a sweeping shimmer/shine overlay to its children. */
interface MotionShimmerProps extends PropsWithChildren {
  className?: string;
}

export function MotionShimmer({ children, className }: MotionShimmerProps) {
  return (
    <div className={cn('shimmer-wrapper', className)}>
      {children}
    </div>
  );
}

/* ══════════════════════════ MotionRipple ══════════════════════════
   Click-ripple effect container. */
interface MotionRippleProps extends PropsWithChildren {
  className?: string;
}

export function MotionRipple({ children, className }: MotionRippleProps) {
  const reduceMotion = useReducedMotion();
  const [ripples, setRipples] = useState<{ x: number; y: number; id: number }[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now();
    setRipples((prev) => [...prev, { x, y, id }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 700);
  };

  return (
    <div className={cn('relative overflow-hidden', className)} onClick={handleClick}>
      {children}
      {ripples.map((r) => (
        <motion.span
          key={r.id}
          className="pointer-events-none absolute rounded-full bg-primary/15"
          style={{ left: r.x, top: r.y, width: 10, height: 10, x: '-50%', y: '-50%' }}
          initial={{ scale: 0, opacity: 0.6 }}
          animate={{ scale: 12, opacity: 0 }}
          transition={{ duration: 0.65, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}
