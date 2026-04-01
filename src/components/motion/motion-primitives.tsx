'use client';

import type { PropsWithChildren } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

import { cn } from '@/lib/utils';

const easeOut = [0.22, 1, 0.36, 1] as const;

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
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 28, filter: 'blur(12px)' }}
      whileInView={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once, amount }}
      transition={{ duration: reduceMotion ? 0.01 : duration, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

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
  amount = 0.15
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
          ? {
              hidden: {},
              visible: {},
            }
          : {
              hidden: {},
              visible: {
                transition: {
                  delayChildren,
                  staggerChildren,
                },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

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
          ? {
              hidden: { opacity: 1 },
              visible: { opacity: 1 },
            }
          : {
              hidden: { opacity: 0, y: 24, filter: 'blur(10px)' },
              visible: {
                opacity: 1,
                y: 0,
                filter: 'blur(0px)',
                transition: {
                  duration: 0.55,
                  ease: easeOut,
                },
              },
            }
      }
    >
      {children}
    </motion.div>
  );
}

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
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      {children}
    </motion.div>
  );
}

