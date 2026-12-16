import React, { useRef, useState } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

export type BloodButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost';
export type BloodButtonSize = 'sm' | 'md' | 'lg';

interface RipplePoint {
  id: number;
  x: number;
  y: number;
}

export interface BloodButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: BloodButtonVariant;
  size?: BloodButtonSize;
  loading?: boolean;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<BloodButtonVariant, string> = {
  primary:
    'bg-gradient-to-r from-[#991B1B] to-[#DC2626] text-white border border-[#991B1B] shadow-[0_6px_18px_rgba(153,27,27,0.35)] hover:shadow-[0_0_26px_rgba(220,38,38,0.65)]',
  secondary:
    'bg-[#FEF2F2] text-[#991B1B] border border-[#FECACA] shadow-sm hover:bg-[#FEE2E2] hover:border-[#DC2626] hover:shadow-[0_0_20px_rgba(220,38,38,0.28)]',
  outline:
    'bg-white text-[#991B1B] border-2 border-[#991B1B]/30 hover:border-[#DC2626] hover:bg-[#FEF2F2] hover:shadow-[0_0_20px_rgba(220,38,38,0.28)]',
  ghost:
    'bg-transparent text-[#991B1B] border border-transparent hover:bg-[#FEF2F2] hover:shadow-[0_0_16px_rgba(220,38,38,0.2)]',
};

const SIZE_CLASSES: Record<BloodButtonSize, string> = {
  sm: 'px-3.5 py-2 text-xs rounded-lg gap-1.5',
  md: 'px-5 py-2.5 text-sm rounded-xl gap-2',
  lg: 'px-6 py-3.5 text-base rounded-2xl gap-2.5',
};

export const BloodButton: React.FC<BloodButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  children,
  disabled,
  onClick,
  type = 'button',
  ...rest
}) => {
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const [ripples, setRipples] = useState<RipplePoint[]>([]);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled || loading) return;

    const rect = buttonRef.current?.getBoundingClientRect();
    const x = rect && e.clientX ? e.clientX - rect.left : (rect?.width ?? 100) / 2;
    const y = rect && e.clientY ? e.clientY - rect.top : (rect?.height ?? 40) / 2;

    const id = Date.now() + Math.floor(Math.random() * 1000);
    setRipples((prev) => [...prev.slice(-3), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 680);

    onClick?.(e);
  };

  return (
    <motion.button
      ref={buttonRef}
      type={type}
      disabled={disabled || loading}
      onClick={handleClick}
      whileHover={disabled || loading ? undefined : { scale: 1.02 }}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 24 }}
      className={[
        'relative inline-flex items-center justify-center overflow-hidden font-semibold tracking-wide transition-all duration-200 select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#DC2626] focus-visible:ring-offset-2 focus-visible:ring-offset-white',
        'disabled:opacity-55 disabled:cursor-not-allowed disabled:shadow-none',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {ripples.map((ripple) => (
        <span
          key={ripple.id}
          data-testid="blood-ripple"
          aria-hidden="true"
          style={{ left: ripple.x, top: ripple.y }}
          className="blood-button-ripple pointer-events-none absolute h-16 w-16 rounded-full bg-radial bg-white/40 ring-2 ring-[#FCA5A5]/60"
        />
      ))}
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {loading && (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        )}
        {children}
      </span>
    </motion.button>
  );
};
