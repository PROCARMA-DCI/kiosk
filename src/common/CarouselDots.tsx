"use client";

import React from "react";

type Props = {
  /** Total number of slides */
  count: number;
  /** Currently active slide index */
  activeIndex: number;
  /** Called when a dot is clicked */
  onSelect?: (index: number) => void;
  /** Visible size of an inactive dot (px) */
  dotSize?: number;
  /** Size of the active (moving) dot (px) */
  activeSize?: number;
  /** Space between dots (px) */
  gap?: number;
  /** Duration of the move animation (ms) */
  duration?: number;
  /** Colour of the active dot and its tail */
  activeColor?: string;
  /** Colour of the inactive dots */
  inactiveColor?: string;
  className?: string;
};

/**
 * Reusable carousel dots with a "moving" indicator.
 * When the active slide changes, the white dot slides to the new position and
 * leaves a lighter tail behind it (the tail stretches, then catches up).
 *
 * <CarouselDots count={n} activeIndex={i} onSelect={goTo} />
 */
export default function CarouselDots({
  count,
  activeIndex,
  onSelect,
  dotSize = 6,
  activeSize = 14,
  gap = 8,
  duration = 350,
  activeColor = "#ffffff",
  inactiveColor = "rgba(255,255,255,0.5)",
  className = "",
}: Props) {
  const slot = activeSize; // each dot sits in a square slot as big as the active dot
  const step = slot + gap;
  const total = count * slot + (count - 1) * gap;

  // Remember where we came from so we know which direction we are moving.
  const prevRef = React.useRef(activeIndex);
  const [prev, setPrev] = React.useState(activeIndex);
  React.useEffect(() => {
    if (prevRef.current !== activeIndex) {
      setPrev(prevRef.current);
      prevRef.current = activeIndex;
    }
  }, [activeIndex]);

  if (count < 2) return null;

  const forward = activeIndex >= prev;
  const headLeft = activeIndex * step;

  // Tail edges. The leading edge moves first, the trailing edge catches up later.
  const tailLeft = headLeft;
  const tailRight = total - (headLeft + slot);

  const fast = `${Math.round(duration * 0.55)}ms`;
  const slow = `${duration}ms`;
  const lag = `${Math.round(duration * 0.3)}ms`;
  const ease = "cubic-bezier(0.4, 0, 0.2, 1)";

  return (
    <div
      className={`relative flex items-center ${className}`}
      style={{ width: total, height: slot, gap }}
    >
      {/* Inactive dots */}
      {Array.from({ length: count }).map((_, i) => (
        <button
          key={i}
          type="button"
          onClick={() => onSelect?.(i)}
          aria-label={`Go to slide ${i + 1}`}
          aria-current={activeIndex === i ? "true" : "false"}
          className="relative z-10 flex items-center justify-center shrink-0"
          style={{ width: slot, height: slot }}
        >
          <span
            className="rounded-full block"
            style={{
              width: dotSize,
              height: dotSize,
              background: inactiveColor,
            }}
          />
        </button>
      ))}

      {/* Tail: stretches toward the new dot, then shrinks (lighter, fades behind) */}
      <span
        aria-hidden
        className="absolute top-0 rounded-full pointer-events-none z-[15]"
        style={{
          height: slot,
          left: tailLeft,
          right: tailRight,
          background: `linear-gradient(${
            forward ? "to right" : "to left"
          }, rgba(255,255,255,0) 0%, ${activeColor}99 100%)`,
          transition: forward
            ? `left ${slow} ${ease} ${lag}, right ${fast} ${ease}`
            : `left ${fast} ${ease}, right ${slow} ${ease} ${lag}`,
        }}
      />

      {/* Head: the solid active dot */}
      <span
        aria-hidden
        className="absolute top-0 rounded-full pointer-events-none z-20"
        style={{
          width: slot,
          height: slot,
          left: headLeft,
          background: activeColor,
          boxShadow: "0 0 4px rgba(0,0,0,0.5)",
          transition: `left ${fast} ${ease}`,
        }}
      />
    </div>
  );
}
