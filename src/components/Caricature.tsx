"use client";

import { useEffect, useId, useRef } from "react";
import { gaze, subscribeGaze } from "@/utils/gaze";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || "";
export const FACE_SRC = `${BASE_PATH}/me-without-pupils.svg`;
const GLASSES_SRC = `${BASE_PATH}/me.svg`;

// In the drawing's 960×560 units. `opening` is the white of each eye. It clips the pupil and the eyelid, so a
// pupil pushed to its `reach` tucks under the lids instead of sliding onto the skin.
const EYES = [
  {
    cx: 462.75,
    cy: 267.17,
    reach: [11, 7],
    pupil:
      "M463.295,260.589c-0.084,0.375-0.237,1.064-0.522,2.344c2.916-1.021,5.424-1.9,7.932-2.779 c0.096,0.232,0.191,0.465,0.287,0.698c-0.973,0.427-2.082,0.686-2.879,1.33c-0.723,0.583-1.106,1.586-1.64,2.405 c0.318,0.305,0.638,0.608,0.956,0.912c1.4-0.956,2.801-1.913,4.404-3.009c1.284,2.048,3.305,4.014,1.562,6.968 c-1.943,3.296-4.041,7.224-8.444,6.194c-4.04-0.944-8.107-2.908-11.452-5.383c-3.644-2.694-2.163-9.935,2.085-11.611 c1.18-0.466,2.907,0.343,4.35,0.699C460.969,259.613,461.949,260.085,463.295,260.589z",
    opening:
      "M429.8 262L431 255.3L432.5 256.3L434 256.8L435.5 257.3L437 256.8L438.5 258.8L440 259.3L441.5 254.3L443 252.3L444.5 251.3L446 249.8L447.5 248.8L449 247.8L450.5 247.3L452 246.8L453.5 246.3L455 245.8L456.5 245.3L458 245.3L459.5 245.3L461 245.3L462.5 245.3L464 245.3L465.5 245.3L467 245.8L468.5 245.8L470 246.3L471.5 246.8L473 247.3L474.5 247.8L476 248.8L477.5 249.3L479 250.3L480.5 251.3L482 252.8L483.5 253.8L485 255.8L486.5 257.8L488 260.3L489.5 262.8L491 265.3L492.5 267.3L494 269.3L495.5 270.3L497 271.3L498 271.8L499.2 275.5L498 279.2L497 279.7L495.5 280.7L494 281.7L492.5 282.2L491 282.7L489.5 283.2L488 283.7L486.5 284.2L485 284.7L483.5 285.2L482 285.7L480.5 286.2L479 286.7L477.5 287.2L476 287.7L474.5 287.7L473 288.2L471.5 288.2L470 288.2L468.5 288.2L467 288.2L465.5 288.2L464 287.7L462.5 287.7L461 287.2L459.5 286.7L458 286.2L456.5 285.7L455 285.2L453.5 284.7L452 284.2L450.5 283.7L449 283.2L447.5 282.7L446 282.2L444.5 281.7L443 281.2L441.5 280.2L440 278.7L438.5 276.7L437 275.2L435.5 273.7L434 271.7L432.5 270.2L431 268.7Z",
    lid: "M499.2 275.5L498 279.2L497 279.7L495.5 280.7L494 281.7L492.5 282.2L491 282.7L489.5 283.2L488 283.7L486.5 284.2L485 284.7L483.5 285.2L482 285.7L480.5 286.2L479 286.7L477.5 287.2L476 287.7L474.5 287.7L473 288.2L471.5 288.2L470 288.2L468.5 288.2L467 288.2L465.5 288.2L464 287.7L462.5 287.7L461 287.2L459.5 286.7L458 286.2L456.5 285.7L455 285.2L453.5 284.7L452 284.2L450.5 283.7L449 283.2L447.5 282.7L446 282.2L444.5 281.7L443 281.2L441.5 280.2L440 278.7L438.5 276.7L437 275.2L435.5 273.7L434 271.7L432.5 270.2L431 268.7L429.8 262",
  },
  {
    cx: 581.55,
    cy: 293.39,
    reach: [8.5, 5.5],
    pupil:
      "M578.152,283.151c0,1.716,0,3.14,0,4.564c2.121-0.208,4.24-0.415,6.276-0.614c-0.35,0.523-1.116,1.667-1.885,2.815 c1.299,0.634,2.575,1.255,4.501,2.194c2.702-0.826,2.742-0.879,2.6-4.488c4.413,3.639,3.874,12.646-0.963,15.373 c-0.709,0.399-1.689,0.759-2.428,0.599c-5.073-1.103-10.017-2.54-14.029-6.134c-1.753-1.571-2.201-3.318-1.38-5.506 C572.316,288.036,574.278,284.584,578.152,283.151z",
    opening:
      "M559.8 291.3L561 287.3L562.5 284.3L564 282.8L565.5 281.8L567 280.3L568.5 279.8L570 278.8L571.5 278.3L573 277.3L574.5 276.8L576 276.8L577.5 276.3L579 275.8L580.5 275.8L582 275.8L583.5 275.8L585 275.8L586.5 275.8L588 275.8L589.5 276.3L591 276.3L592.5 276.8L594 277.3L595.5 277.8L597 278.8L598.5 279.3L600 280.8L601.5 281.8L603 283.3L604.5 284.8L606 287.3L607 290.3L608.2 304.5L607 318.7L606 318.7L604.5 318.7L603 318.7L601.5 318.7L600 318.7L598.5 318.7L597 318.7L595.5 318.7L594 318.7L592.5 316.2L591 316.2L589.5 315.7L588 315.2L586.5 314.7L585 313.7L583.5 312.7L582 311.7L580.5 309.7L579 308.2L577.5 307.7L576 306.7L574.5 305.7L573 304.7L571.5 303.7L570 302.7L568.5 301.7L567 300.7L565.5 299.2L564 298.2L562.5 296.7L561 295.2Z",
    lid: "M608.2 304.5L607 318.7L606 318.7L604.5 318.7L603 318.7L601.5 318.7L600 318.7L598.5 318.7L597 318.7L595.5 318.7L594 318.7L592.5 316.2L591 316.2L589.5 315.7L588 315.2L586.5 314.7L585 313.7L583.5 312.7L582 311.7L580.5 309.7L579 308.2L577.5 307.7L576 306.7L574.5 305.7L573 304.7L571.5 303.7L570 302.7L568.5 301.7L567 300.7L565.5 299.2L564 298.2L562.5 296.7L561 295.2L559.8 291.3",
  },
];

// How far the eyelids sit above the eyes when open, in drawing units.
const LID_TRAVEL = 46;
// Pointer distance from an eye, in CSS pixels, at which that pupil reaches the edge of its travel.
const FULL_REACH_PX = 240;
// After this long without the pointer or typing, the eyes start glancing around on their own.
const IDLE_MS = 5000;

const GLASSES = {
  hover: "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100",
  on: "opacity-100",
  off: "opacity-0",
};

export type Gaze = "follow" | "think";

type CaricatureProps = {
  /** The part of the 960×560 drawing to show. */
  viewBox?: string;
  gaze?: Gaze;
  glasses?: boolean | "hover";
  /** Accessible name. Without one, the drawing is decorative. */
  label?: string;
  className?: string;
};

export default function Caricature({
  viewBox = "0 0 960 560",
  gaze: mode = "follow",
  glasses = false,
  label,
  className,
}: CaricatureProps) {
  const id = useId().replace(/[^\w-]/g, "");
  const svgRef = useRef<SVGSVGElement>(null);
  const pupilRefs = useRef<(SVGPathElement | null)[]>([]);
  const lidRefs = useRef<(SVGGElement | null)[]>([]);
  const modeRef = useRef(mode);
  const wakeRef = useRef(() => {});

  useEffect(() => {
    modeRef.current = mode;
    wakeRef.current();
  }, [mode]);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const pupils = pupilRefs.current;
    const lids = lidRefs.current;
    const offsets = EYES.map(() => ({ x: 0, y: 0 }));
    let glance = { x: 0, y: 0, until: 0 };
    let visible = false;
    let frame = 0;
    let timer = 0;
    let blinkTimer = 0;
    let last = 0;

    const following = (now: number) => gaze.at > 0 && now - gaze.at < IDLE_MS;

    const targets = (now: number) => {
      if (modeRef.current === "think") {
        const sweep = Math.sin(now / 650) * 0.8;
        return EYES.map(({ reach: [rx, ry] }) => ({ x: sweep * rx, y: -ry }));
      }
      const m = following(now) ? svg.getScreenCTM() : null;
      if (m) {
        const det = m.a * m.d - m.b * m.c;
        return EYES.map(({ cx, cy, reach: [rx, ry] }) => {
          const dx = gaze.x - (m.a * cx + m.c * cy + m.e);
          const dy = gaze.y - (m.b * cx + m.d * cy + m.f);
          // The same direction in drawing units, since the drawing can be scaled or rotated on screen.
          const ux = (m.d * dx - m.c * dy) / det;
          const uy = (m.a * dy - m.b * dx) / det;
          const length = Math.hypot(ux, uy) || 1;
          const pull = Math.min(1, Math.hypot(dx, dy) / FULL_REACH_PX);
          return { x: (ux / length) * rx * pull, y: (uy / length) * ry * pull };
        });
      }
      if (now >= glance.until) {
        const angle = Math.random() * Math.PI * 2;
        const distance = Math.random() < 0.6 ? 0.7 : 0;
        glance = {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          until: now + 1500 + Math.random() * 2500,
        };
      }
      return EYES.map(({ reach: [rx, ry] }) => ({ x: glance.x * rx, y: glance.y * ry }));
    };

    const tick = (now: number) => {
      frame = 0;
      const ease = 1 - Math.exp(-(last ? Math.min(now - last, 50) : 16) / 60);
      last = now;
      let settled = true;
      targets(now).forEach((target, i) => {
        const offset = offsets[i];
        offset.x += (target.x - offset.x) * ease;
        offset.y += (target.y - offset.y) * ease;
        if (Math.abs(target.x - offset.x) > 0.05 || Math.abs(target.y - offset.y) > 0.05) settled = false;
        pupils[i]?.setAttribute("transform", `translate(${offset.x.toFixed(2)} ${offset.y.toFixed(2)})`);
      });
      if (!settled || modeRef.current === "think") {
        frame = requestAnimationFrame(tick);
        return;
      }
      last = 0;
      timer = window.setTimeout(wake, following(now) ? IDLE_MS - (now - gaze.at) : glance.until - now);
    };

    const wake = () => {
      window.clearTimeout(timer);
      if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const blink = () => {
      if (visible && !document.hidden) {
        const open = { transform: `translateY(-${LID_TRAVEL}px)` };
        const shut = { transform: "translateY(0)" };
        const keyframes = [open, { ...shut, offset: 0.45 }, { ...shut, offset: 0.55 }, open];
        lids.forEach((lid) => lid?.animate(keyframes, { duration: 180, easing: "ease-in-out" }));
      }
      blinkTimer = window.setTimeout(blink, Math.random() < 0.2 ? 280 : 2500 + Math.random() * 4000);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    observer.observe(svg);
    const unsubscribe = subscribeGaze(wake);
    document.addEventListener("visibilitychange", wake);
    wakeRef.current = wake;
    blinkTimer = window.setTimeout(blink, 1500 + Math.random() * 2000);

    return () => {
      observer.disconnect();
      unsubscribe();
      document.removeEventListener("visibilitychange", wake);
      wakeRef.current = () => {};
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.clearTimeout(blinkTimer);
    };
  }, []);

  return (
    <svg
      ref={svgRef}
      viewBox={viewBox}
      className={className}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <defs>
        {EYES.map((eye, i) => (
          <clipPath key={i} id={`${id}-eye-${i}`}>
            <path d={eye.opening} />
          </clipPath>
        ))}
      </defs>
      <image href={FACE_SRC} width="960" height="560" />
      {EYES.map((eye, i) => (
        <g key={i} clipPath={`url(#${id}-eye-${i})`}>
          <path
            ref={(el) => {
              pupilRefs.current[i] = el;
            }}
            d={eye.pupil}
          />
          <g
            ref={(el) => {
              lidRefs.current[i] = el;
            }}
            transform={`translate(0 -${LID_TRAVEL})`}
          >
            <path d={eye.opening} fill="#fff" />
            <path d={eye.lid} fill="none" stroke="#000" strokeWidth={3.5} strokeLinejoin="round" />
          </g>
        </g>
      ))}
      <image
        href={GLASSES_SRC}
        width="960"
        height="560"
        className={`transition-opacity duration-300 ${GLASSES[glasses === "hover" ? "hover" : glasses ? "on" : "off"]}`}
      />
    </svg>
  );
}
