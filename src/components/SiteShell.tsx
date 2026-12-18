"use client";

import { useCallback, useState, type ReactNode } from "react";
import type { ProjectMeta } from "@/content/site";
import { PaletteContext } from "@/utils/palette";
import CommandPalette from "./CommandPalette";
import Footer from "./Footer";
import Navigation from "./Navigation";

export default function SiteShell({ projects, children }: { projects: ProjectMeta[]; children: ReactNode }) {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const openPalette = useCallback(() => setPaletteOpen(true), []);

  return (
    <PaletteContext value={openPalette}>
      <div className="relative bg-brutalist-white">
        <Navigation onOpenPalette={openPalette} />
        <main className="container mx-auto px-6 pb-12 text-brutalist-black" style={{ paddingLeft: 0 }}>
          {children}
        </main>
        <Footer />
        <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} projects={projects} />
      </div>
    </PaletteContext>
  );
}
