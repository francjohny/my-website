import type { CSSProperties } from "react";

const TILTS = [-1.6, 1.2, -0.6, 1.8, -1.2, 0.8];

// Deterministic so the prerendered HTML matches what React renders on hydration.
export const tilt = (index: number) =>
  ({ "--rotation": `${TILTS[index % TILTS.length]}deg` }) as CSSProperties;
