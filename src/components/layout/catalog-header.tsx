'use client';

import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";
import { useScrolled } from "@/hooks/use-scrolled";
import { FloatingHeaderShell, HeaderBrand } from "@/components/layout/header-brand";

interface CatalogHeaderProps {
  variant?: "light" | "hero";
}

export function CatalogHeader({ variant = "light" }: CatalogHeaderProps) {
  const isScrolled = useScrolled(40);

  if (variant === "hero") {
    return (
      <FloatingHeaderShell isScrolled={isScrolled} navLabel="Navegação do catálogo">
        <HeaderBrand
          isScrolled={isScrolled}
          href="/"
          ariaLabel="Voltar para a vitrine"
        />

        <Link
          href="/minha-conta/signin"
          className="inline-flex items-center gap-1.5 sm:gap-2 bg-white text-marinho text-xs sm:text-sm font-semibold px-3 sm:px-5 py-1.5 sm:py-2 squircle-border shadow-xs hover:bg-turquesa-light transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
        >
          <User size={14} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
          <span>Minha conta</span>
        </Link>
      </FloatingHeaderShell>
    );
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/85 backdrop-blur-md border-b border-borda">
      <nav
        aria-label="Navegação do catálogo"
        className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-8 lg:px-14 py-2.5 min-h-[var(--header-h)]"
      >
        <Link
          href="/produtos"
          className="inline-flex items-center gap-2 min-h-11 px-2 -ml-2 text-texto-principal text-sm font-semibold hover:text-turquesa-deep transition-colors group whitespace-nowrap shrink-0"
        >
          <ArrowLeft
            size={16}
            strokeWidth={2.4}
            className="group-hover:-translate-x-0.5 transition-transform"
            aria-hidden="true"
          />
          <span>Catálogo</span>
        </Link>

        <div className="hidden md:flex items-center gap-2 text-xs font-medium">
          <Link
            href="/"
            className="font-unkempt text-base text-ouro-ink hover:text-marinho transition-colors"
          >
            A Ciência da <span className="text-turquesa-deep">Lua</span>
          </Link>
          <span className="text-texto-terciario/50" aria-hidden="true">/</span>
          <span className="text-texto-secundario">Material</span>
        </div>

        <Link
          href="/minha-conta/signin"
          className="inline-flex items-center gap-1.5 sm:gap-2 min-h-10 bg-marinho text-white text-xs sm:text-sm font-semibold px-3.5 sm:px-4.5 py-1.5 squircle-border shadow-xs hover:bg-marinho-light transition-all active:scale-95 shrink-0 whitespace-nowrap"
        >
          <User size={14} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
          <span>Minha conta</span>
        </Link>
      </nav>
    </header>
  );
}