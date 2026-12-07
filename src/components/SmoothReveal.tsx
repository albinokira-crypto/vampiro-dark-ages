import React, { useEffect, useRef, type ReactNode } from 'react';
import { triggerSmoothReveal, type RevealVariant } from '../utils/smoothReveal';

export const SmoothReveal: React.FC<{
  children: ReactNode;
  triggerKey?: string | number | boolean | null;
  variant?: RevealVariant;
  animateOnMount?: boolean;
  className?: string;
}> = ({ children, triggerKey, variant = 'tab', animateOnMount = true, className }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    if (!mountedRef.current) {
      mountedRef.current = true;
      if (!animateOnMount) return;
    }
    triggerSmoothReveal(ref.current, variant);
  }, [triggerKey, variant, animateOnMount]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
};
