"use client";

import type { ReactNode } from "react";
import { motion, MotionConfig, type Variants } from "motion/react";

const ease = [0.22, 1, 0.36, 1] as const;

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

// Срабатывает, как только любой край блока поднялся выше нижних 10% экрана. Порог не зависит
// от высоты блока, поэтому высокие сетки (услуги, новости) на узком экране тоже проявляются.
const viewport = { once: true, amount: "some", margin: "0px 0px -10% 0px" } as const;

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

/** Мягкое появление снизу при входе во вьюпорт. */
export function FadeUp({ children, className, delay = 0 }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={fadeUp}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

type StaggerProps = RevealProps & {
  as?: "div" | "ul" | "ol";
  stagger?: number;
};

/** Контейнер, который поочерёдно проявляет вложенные StaggerItem. */
export function Stagger({ children, className, delay = 0, stagger = 0.08, as = "div" }: StaggerProps) {
  const Component = motion[as];

  return (
    <Component
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={viewport}
      variants={{ hidden: {}, visible: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({ children, className, as = "div" }: RevealProps & { as?: "div" | "li" | "article" }) {
  const Component = motion[as];

  return (
    <Component className={className} variants={fadeUp}>
      {children}
    </Component>
  );
}

/** Уважает системную настройку «уменьшить движение». */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
