import { animate, useReducedMotion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';

interface RollingNumberProps {
  value: number;
  duration?: number;
  format?: (val: number) => string;
  className?: string;
}

export function RollingNumber({
  value,
  duration = 0.65,
  format = (v) => String(Math.round(v)),
  className = '',
}: Readonly<RollingNumberProps>) {
  const prefersReducedMotion = useReducedMotion();
  const prevValueRef = useRef(value);
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    const start = prevValueRef.current;
    prevValueRef.current = value;

    if (prefersReducedMotion || start === value) {
      setDisplayValue(value);
      return;
    }

    const controls = animate(start, value, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplayValue(latest),
      onComplete: () => setDisplayValue(value),
    });

    return () => controls.stop();
  }, [value, duration, prefersReducedMotion]);

  return <span className={`tabular-nums ${className}`}>{format(displayValue)}</span>;
}
