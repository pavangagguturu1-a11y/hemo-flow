import React, { useMemo } from 'react';
import rbcImg from '../assets/rbc.webp';
import wbcImg from '../assets/wbc.webp';
import type { BloodCellDirection } from '../types/hemoflow';

export interface BloodCellFlowProps {
  direction: BloodCellDirection;
  density?: 'normal' | 'dense';
  tone?: 'light' | 'crimson';
  className?: string;
}

interface CellDescriptor {
  id: number;
  kind: 'rbc' | 'wbc';
  size: number;
  topPct: number;
  leftPct: number;
  durationSec: number;
  delaySec: number;
  opacity: number;
  tiltDeg: number;
  depthBlur: number;
}

const DIRECTION_CLASS: Record<BloodCellDirection, string> = {
  left: 'blood-cell-dir-left',
  right: 'blood-cell-dir-right',
  up: 'blood-cell-dir-up',
  down: 'blood-cell-dir-down',
  'diagonal-down-right': 'blood-cell-dir-diagonal-down-right',
  'diagonal-up-right': 'blood-cell-dir-diagonal-up-right',
  'diagonal-up-left': 'blood-cell-dir-diagonal-up-left',
  spiral: 'blood-cell-dir-spiral',
};

export const BloodCellFlow: React.FC<BloodCellFlowProps> = ({
  direction,
  density = 'normal',
  tone = 'light',
  className = '',
}) => {
  const count = tone === 'crimson' ? 46 : density === 'dense' ? 36 : 24;

  const cells = useMemo<CellDescriptor[]>(() => {
    return Array.from({ length: count }, (_, idx) => {
      const seed = (idx + 1) * 43;
      const isWbc = idx % 6 === 5;
      const isBackgroundLayer = idx % 3 === 0;
      const baseSize =
        tone === 'crimson'
          ? isWbc
            ? 62 + (seed % 32)
            : 54 + (seed % 56)
          : isWbc
          ? 52 + (seed % 26)
          : 44 + (seed % 42);
      const size = isBackgroundLayer ? Math.round(baseSize * 0.82) : baseSize;
      const durationSec =
        (tone === 'crimson' || density === 'dense' ? 14 : 20) + (idx % 7) * 2.2;
      const delaySec = -((idx * 1.85) % durationSec);

      return {
        id: idx,
        kind: isWbc ? 'wbc' : 'rbc',
        size,
        topPct: ((idx * 17 + 3) % 92) + 2,
        leftPct: ((idx * 23 + 7) % 92) + 2,
        durationSec,
        delaySec,
        opacity:
          tone === 'crimson'
            ? isBackgroundLayer
              ? 0.72
              : 0.94
            : density === 'dense'
            ? isBackgroundLayer
              ? 0.58
              : 0.86
            : isBackgroundLayer
            ? 0.45
            : 0.75,
        tiltDeg: (idx * 37) % 360,
        depthBlur: isBackgroundLayer ? 1.0 : 0,
      };
    });
  }, [count, density, tone]);

  const animClass = DIRECTION_CLASS[direction];

  return (
    <div
      data-testid="blood-cell-flow"
      data-direction={direction}
      data-density={density}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 overflow-hidden z-0 ${className}`}
    >
      {/* Clinical atmospheric backdrop */}
      {tone === 'crimson' ? (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,#B91C1C_0%,#881313_52%,#5C0A0A_100%)]" />
      ) : (
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,#FFFFFF_0%,#FAFAFA_54%,#FEF2F2_100%)]" />
      )}

      {cells.map((cell) => {
        const positionStyle: React.CSSProperties =
          direction === 'up' || direction === 'down'
            ? { left: `${cell.leftPct}%`, top: 0 }
            : direction === 'left' || direction === 'right'
            ? { top: `${cell.topPct}%`, left: 0 }
            : { top: `${cell.topPct * 0.45}%`, left: `${cell.leftPct * 0.45}%` };

        return (
          <div
            key={cell.id}
            className={`blood-cell-particle ${animClass}`}
            style={{
              ...positionStyle,
              width: `${cell.size}px`,
              height: `${cell.size}px`,
              opacity: cell.opacity,
              animationDuration: `${cell.durationSec}s`,
              animationDelay: `${cell.delaySec}s`,
            }}
          >
            <img
              src={cell.kind === 'rbc' ? rbcImg : wbcImg}
              alt=""
              draggable={false}
              className="animate-cell-tumble h-full w-full object-contain select-none"
              style={{
                animationDelay: `${-(cell.id * 0.7)}s`,
                filter: cell.depthBlur
                  ? `blur(${cell.depthBlur}px) drop-shadow(0 8px 14px rgba(80,10,10,0.28))`
                  : 'drop-shadow(0 10px 18px rgba(80,10,10,0.32))',
              }}
            />
          </div>
        );
      })}
    </div>
  );
};
