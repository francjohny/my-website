"use client";

import { useState, useEffect, useSyncExternalStore, type MouseEvent } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { FiMenu, FiX } from "react-icons/fi";
import { scrollToId } from "@/utils/scroll";

const SECTIONS = ["about", "projects", "consult", "contact"];

const noSubscription = () => () => {};
const platformShortcut = () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘K" : "Ctrl K");

interface NavigationProps {
  onOpenPalette: () => void;
}

export default function Navigation({ onOpenPalette }: NavigationProps) {
  const pathname = usePathname();
  const onHome = pathname === "/" || pathname === "";
  const [scrolledSection, setScrolledSection] = useState("about");
  const activeSection = onHome ? scrolledSection : pathname.startsWith("/projects") ? "projects" : "";
  // The menu belongs to the page it was opened on, so navigating closes it.
  const [menuOpenOn, setMenuOpenOn] = useState<string | null>(null);
  const isMobileMenuOpen = menuOpenOn === pathname;
  const setIsMobileMenuOpen = (open: boolean) => setMenuOpenOn(open ? pathname : null);
  const [showFullName, setShowFullName] = useState(true);
  const shortcut = useSyncExternalStore(noSubscription, platformShortcut, () => "⌘K");

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowFullName(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  // Next's own hash scroll ignores scroll-margin, which leaves the target under this fixed nav.
  useEffect(() => {
    if (!window.location.hash) return;
    const id = decodeURIComponent(window.location.hash.slice(1));
    const timer = window.setTimeout(() => scrollToId(id), 60);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    if (!onHome) return;
    const handleScroll = () => {
      const current = SECTIONS.find((section) => {
        const element = document.getElementById(section);
        if (!element) return false;
        const rect = element.getBoundingClientRect();
        return rect.top <= 120 && rect.bottom >= 120;
      });
      if (current) setScrolledSection(current);
    };
    const frame = requestAnimationFrame(handleScroll);
    window.addEventListener("scroll", handleScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [onHome]);

  const handleSectionClick = (event: MouseEvent<HTMLAnchorElement>, section: string) => {
    setIsMobileMenuOpen(false);
    if (onHome && scrollToId(section)) {
      event.preventDefault();
      setScrolledSection(section);
    }
  };

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onHome) return;
    event.preventDefault();
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <nav className="brutalist-nav" aria-label="Main">
      <div className="container mx-auto px-6 flex justify-between items-center gap-4">
        <Link
          href="/"
          onClick={handleLogoClick}
          onMouseEnter={() => setShowFullName(true)}
          onMouseLeave={() => setShowFullName(false)}
          className="text-2xl font-black uppercase tracking-tighter"
          aria-label="Francis Johny, home"
        >
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center"
            aria-hidden="true"
          >
            <div className="relative inline-flex items-center">
              F
              <motion.div
                initial={{ width: "auto", opacity: 1 }}
                animate={{
                  width: showFullName ? "auto" : 0,
                  opacity: showFullName ? 1 : 0,
                }}
                transition={{
                  width: { duration: 0.3, ease: "easeInOut" },
                  opacity: { duration: 0.2 },
                }}
                style={{ originX: 0 }}
                className="overflow-hidden"
              >
                RANCIS
              </motion.div>
            </div>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: !showFullName ? 1 : 0,
                scale: !showFullName ? 1 : 0,
              }}
              transition={{
                duration: 0.2,
                delay: showFullName ? 0 : 0.3,
                ease: "backOut",
              }}
              className="text-brutalist-accent mx-1"
            >
              .
            </motion.span>
            <div className="relative inline-flex items-center">
              J
              <motion.div
                initial={{ width: "auto", opacity: 1 }}
                animate={{
                  width: showFullName ? "auto" : 0,
                  opacity: showFullName ? 1 : 0,
                }}
                transition={{
                  width: { duration: 0.3, ease: "easeInOut" },
                  opacity: { duration: 0.2 },
                }}
                style={{ originX: 0 }}
                className="overflow-hidden"
              >
                OHNY
              </motion.div>
            </div>
          </motion.div>
        </Link>

        <div className="hidden lg:flex">
          {SECTIONS.map((section) => (
            <Link
              key={section}
              href={`/#${section}`}
              onClick={(event) => handleSectionClick(event, section)}
              className={`brutalist-nav-link ${activeSection === section ? "active" : ""}`}
              aria-current={activeSection === section ? "true" : undefined}
            >
              {section}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenPalette}
            className="brutalist-button px-4! py-2! md:px-6! md:py-3! whitespace-nowrap"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K Control+K"
          >
            Ask <span className="hidden md:inline text-brutalist-accent">{shortcut}</span>
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-brutalist-black text-2xl border-2 border-brutalist-black p-1"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-menu"
          >
            {isMobileMenuOpen ? <FiX aria-hidden="true" /> : <FiMenu aria-hidden="true" />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div id="mobile-menu" className="lg:hidden bg-brutalist-white border-t-4 border-brutalist-black">
          <div className="container mx-auto px-6 py-4 space-y-4">
            {SECTIONS.map((section) => (
              <Link
                key={section}
                href={`/#${section}`}
                onClick={(event) => handleSectionClick(event, section)}
                className={`block w-full text-left py-2 font-bold uppercase ${
                  activeSection === section
                    ? "bg-brutalist-black text-brutalist-white px-2"
                    : "text-brutalist-black"
                }`}
              >
                {section}
              </Link>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
}
