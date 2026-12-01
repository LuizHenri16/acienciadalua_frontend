"use client";

import Link from "next/link";
import { User } from "lucide-react";
import { useScrolled } from "@/hooks/use-scrolled";
import { FloatingHeaderShell, HeaderBrand } from "@/components/layout/header-brand";

export function CatalogHeroHeader() {
  const isScrolled = useScrolled(40);

  return (
    <FloatingHeaderShell isScrolled={isScrolled} navLabel="Navegação do catálogo">
      <HeaderBrand isScrolled={isScrolled} href="/" ariaLabel="Voltar para a vitrine" />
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
