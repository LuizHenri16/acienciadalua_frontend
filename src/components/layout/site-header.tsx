'use client';

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Menu, User, X } from "lucide-react";
import { useScrolled } from "@/hooks/use-scrolled";
import {
  FloatingHeaderShell,
  HEADER_ACTIVE_PILL_CLASS,
  HEADER_MOBILE_ACTIVE_PILL_CLASS,
  HeaderBrand,
} from "@/components/layout/header-brand";

const navSections = [
  { id: "banner", label: "Início" },
  { id: "para-estudar", label: "Para Estudar" },
  { id: "para-dar-aula", label: "Para Dar Aula" },
  { id: "sobre", label: "Sobre" },
  { id: "faq", label: "FAQ" },
] as const;

type SectionId = (typeof navSections)[number]["id"];

export function SiteHeader() {
  const router = useRouter();
  const isScrolled = useScrolled(40);

  const [activeSection, setActiveSection] = useState<SectionId>("banner");
  const [hoveredSection, setHoveredSection] = useState<SectionId | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeRef = useRef<SectionId>("banner");
  const offsetsRef = useRef<{ id: SectionId; top: number }[]>([]);
  const navLockRef = useRef<{ id: SectionId; timer: number } | null>(null);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      const measured: { id: SectionId; top: number }[] = [];
      for (const section of navSections) {
        const el = document.getElementById(section.id);
        if (el) {
          measured.push({
            id: section.id,
            top: el.getBoundingClientRect().top + window.scrollY,
          });
        }
      }
      measured.sort((a, b) => a.top - b.top);
      offsetsRef.current = measured;
    };

    const update = () => {
      frame = 0;
      const scrollY = window.scrollY;

      const lock = navLockRef.current;
      if (lock) {
        if (lock.id !== activeRef.current) {
          activeRef.current = lock.id;
          setActiveSection(lock.id);
        }
        return;
      }

      if (offsetsRef.current.length === 0) {
        measure();
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 80;

      let current: SectionId = nearBottom ? "faq" : "banner";
      if (!nearBottom) {
        const marker = scrollY + Math.min(220, Math.round(window.innerHeight * 0.3));
        for (const section of offsetsRef.current) {
          if (marker >= section.top) current = section.id;
        }
      }

      if (current !== activeRef.current) {
        activeRef.current = current;
        setActiveSection(current);
      }
    };

    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const remeasure = () => {
      measure();
      schedule();
    };

    const clearLock = () => {
      if (navLockRef.current) {
        window.clearTimeout(navLockRef.current.timer);
        navLockRef.current = null;
      }
    };

    measure();
    schedule();

    const mainTarget = document.getElementById("main-content") ?? document.body;
    const resizeObserver = new ResizeObserver(remeasure);
    resizeObserver.observe(document.body);
    if (mainTarget !== document.body) {
      resizeObserver.observe(mainTarget);
    }

    const mutationObserver = new MutationObserver(remeasure);
    mutationObserver.observe(mainTarget, { childList: true, subtree: true });

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", remeasure, { passive: true });
    window.addEventListener("wheel", clearLock, { passive: true });
    window.addEventListener("touchstart", clearLock, { passive: true });
    window.addEventListener("keydown", clearLock, { passive: true });

    return () => {
      clearLock();
      window.cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("wheel", clearLock);
      window.removeEventListener("touchstart", clearLock);
      window.removeEventListener("keydown", clearLock);
    };
  }, []);

  function handleNavigate(id: SectionId) {
    activeRef.current = id;
    setActiveSection(id);
    setMobileOpen(false);

    if (navLockRef.current) {
      window.clearTimeout(navLockRef.current.timer);
      navLockRef.current = null;
    }

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced) {
      const timer = window.setTimeout(() => {
        navLockRef.current = null;
      }, 750);
      navLockRef.current = { id, timer };
    }

    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
    }
  }

  const drawer = (
    <AnimatePresence>
      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -8, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -8, scale: 0.98 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="lg:hidden mx-auto max-w-6xl mt-2 px-4 py-3 squircle-border bg-marinho/95 backdrop-blur-md border border-white/12 shadow-xl flex flex-col gap-1 origin-top"
        >
          {navSections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <motion.a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(section.id);
                }}
                whileTap={{ scale: 0.98 }}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-4 py-2.5 squircle-border-sm text-sm transition-colors ${
                  isActive
                    ? "text-white font-semibold"
                    : "text-white/75 hover:bg-white/8 hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobile-active-nav"
                    aria-hidden="true"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 34,
                    }}
                    className={`absolute inset-0 squircle-border-sm ${HEADER_MOBILE_ACTIVE_PILL_CLASS}`}
                  />
                )}
                <span className="relative z-10">{section.label}</span>
              </motion.a>
            );
          })}
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <MotionConfig reducedMotion="user">
      <FloatingHeaderShell
        isScrolled={isScrolled}
        navLabel="Navegação principal"
        drawer={drawer}
      >
        <HeaderBrand
          isScrolled={isScrolled}
          href="#banner"
          ariaLabel="Ir para o início da página"
          onClick={(e) => {
            e.preventDefault();
            handleNavigate("banner");
          }}
        />

        <div
          className="hidden lg:flex items-center gap-1"
          onMouseLeave={() => setHoveredSection(null)}
        >
          {navSections.map((section) => {
            const isActive = activeSection === section.id;
            const isHovered = hoveredSection === section.id;
            return (
              <motion.a
                key={section.id}
                href={`#${section.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigate(section.id);
                }}
                onMouseEnter={() => setHoveredSection(section.id)}
                onFocus={() => setHoveredSection(section.id)}
                onBlur={() => setHoveredSection(null)}
                whileTap={{ scale: 0.96 }}
                aria-current={isActive ? "page" : undefined}
                className={`relative px-3.5 py-1.5 squircle-border text-xs lg:text-sm transition-colors duration-200 whitespace-nowrap ${
                  isActive
                    ? "text-white font-semibold"
                    : "text-white/75 hover:text-white font-medium"
                }`}
              >
                {isHovered && !isActive && (
                  <motion.span
                    layoutId="header-hover-nav"
                    aria-hidden="true"
                    transition={{
                      type: "spring",
                      stiffness: 480,
                      damping: 36,
                    }}
                    className="absolute inset-0 squircle-border bg-white/10"
                  />
                )}
                {isActive && (
                  <motion.span
                    layoutId="header-active-nav"
                    aria-hidden="true"
                    transition={{
                      type: "spring",
                      stiffness: 420,
                      damping: 34,
                      mass: 0.85,
                    }}
                    className={`absolute inset-0 squircle-border ${HEADER_ACTIVE_PILL_CLASS}`}
                  />
                )}
                <span className="relative z-10">{section.label}</span>
              </motion.a>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => router.push("/minha-conta/signin")}
            className="inline-flex items-center gap-1.5 sm:gap-2 bg-white text-marinho text-xs sm:text-sm font-semibold px-3 sm:px-5 py-1.5 sm:py-2 squircle-border shadow-xs hover:bg-turquesa-light transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
          >
            <User size={14} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
            <span>Minha conta</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/10 border border-white/15 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X size={17} /> : <Menu size={17} />}
          </button>
        </div>
      </FloatingHeaderShell>
    </MotionConfig>
  );
}
