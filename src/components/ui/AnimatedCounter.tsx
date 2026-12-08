"use client";

import { useEffect, useState } from "react";
import { animate, useReducedMotion } from "framer-motion";

interface AnimatedCounterProps {
  value: number;
  suffix?: string;
  duration?: number;
}

export default function AnimatedCounter({
  value,
  suffix = "",
  duration = 1.5,
}: AnimatedCounterProps) {
  const shouldReduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const displayedValue = shouldReduceMotion ? value : display;

  useEffect(() => {
    if (shouldReduceMotion) return;

    const controls = animate(0, value, {
      duration,
      ease: "easeOut",
      onUpdate: (latest) => setDisplay(Math.round(latest)),
    });
    return () => controls.stop();
  }, [value, duration, shouldReduceMotion]);

  return (
    <span>
      {displayedValue}
      {suffix}
    </span>
  );
}