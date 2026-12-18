"use client";

import { preload } from "react-dom";
import { useOpenPalette } from "@/utils/palette";
import { useShortcutLabel } from "@/utils/shortcut";
import Caricature, { FACE_SRC } from "./Caricature";

export default function HeroCaricature() {
  preload(FACE_SRC, { as: "image", fetchPriority: "high" });
  const openPalette = useOpenPalette();
  const shortcut = useShortcutLabel();

  return (
    <div className="group relative">
      <Caricature glasses="hover" label="Hand-drawn caricature of Francis Johny" className="block w-full h-auto" />
      <button
        type="button"
        onClick={openPalette}
        aria-keyshortcuts="Meta+K Control+K"
        className="absolute inset-0 cursor-pointer"
      >
        <span className="absolute left-[1%] top-[44%] w-[36%] -rotate-3 translate-y-1 bg-brutalist-black px-3 py-2 text-left font-mono text-[11px] sm:text-xs font-bold uppercase leading-tight tracking-widest text-brutalist-white shadow-[5px_5px_0_#ff0000] opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
          Ask about my work{" "}
          <span className="ml-1 text-brutalist-accent [@media(hover:none)]:hidden">{shortcut}</span>
          <span
            aria-hidden="true"
            className="absolute left-full top-1/2 -translate-y-1/2 border-y-[7px] border-l-[10px] border-y-transparent border-l-brutalist-black"
          />
        </span>
      </button>
    </div>
  );
}
