'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X } from "lucide-react";
import { clearCustomerToken } from "@/lib/auth/cookies";
import { useScrolled } from "@/hooks/use-scrolled";
import {
  FloatingHeaderShell,
  HEADER_ACTIVE_PILL_CLASS,
  HEADER_MOBILE_ACTIVE_PILL_CLASS,
  HeaderBrand,
} from "@/components/layout/header-brand";

interface AccountHeaderProps {
  userName?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Vitrine", active: false },
  { href: "/produtos", label: "Catálogo", active: false },
  { href: "/minha-conta", label: "Minha conta", active: true },
] as const;

export function AccountHeader({ userName }: AccountHeaderProps) {
  const router = useRouter();
  const isScrolled = useScrolled(40);
  const [mobileOpen, setMobileOpen] = useState(false);

  const trimmedName = userName?.trim() || "";
  const firstName = trimmedName ? trimmedName.split(/\s+/)[0] : "";
  const initial = firstName ? firstName.charAt(0).toUpperCase() : "M";

  const handleExit = async () => {
    setMobileOpen(false);
    await clearCustomerToken();
    router.push("/");
  };

  const drawer = mobileOpen ? (
    <div className="lg:hidden mx-auto max-w-6xl mt-2 px-4 py-3 squircle-border bg-marinho/95 backdrop-blur-md border border-white/12 shadow-xl flex flex-col gap-1">
      {NAV_LINKS.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setMobileOpen(false)}
          aria-current={item.active ? "page" : undefined}
          className={`px-4 py-2.5 squircle-border-sm text-sm transition-colors ${
            item.active
              ? `${HEADER_MOBILE_ACTIVE_PILL_CLASS} text-white font-semibold`
              : "text-white/75 hover:bg-white/8 hover:text-white"
          }`}
        >
          {item.label}
        </Link>
      ))}
    </div>
  ) : null;

  return (
    <FloatingHeaderShell
      isScrolled={isScrolled}
      navLabel="Navegação da conta"
      drawer={drawer}
    >
      <HeaderBrand
        isScrolled={isScrolled}
        href="/"
        ariaLabel="Ir para a vitrine"
      />

      <div className="hidden lg:flex items-center gap-1">
        {NAV_LINKS.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={item.active ? "page" : undefined}
            className={`relative px-3.5 py-1.5 squircle-border text-xs lg:text-sm transition-colors duration-200 whitespace-nowrap ${
              item.active
                ? "text-white font-semibold"
                : "text-white/75 hover:text-white font-medium"
            }`}
          >
            {item.active && (
              <span
                aria-hidden="true"
                className={`nav-pill-enter absolute inset-0 squircle-border ${HEADER_ACTIVE_PILL_CLASS}`}
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </Link>
        ))}
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        {firstName && (
          <div className="hidden sm:inline-flex items-center gap-2 pr-1 text-white/90">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-white/15 border border-white/20 text-white text-xs font-bold flex items-center justify-center shrink-0 select-none"
            >
              {initial}
            </span>
            <span className="text-xs font-medium max-w-[110px] truncate">
              {firstName}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleExit}
          className="inline-flex items-center gap-1.5 sm:gap-2 bg-white text-marinho text-xs sm:text-sm font-semibold px-3 sm:px-5 py-1.5 sm:py-2 squircle-border shadow-xs hover:bg-turquesa-light transition-all cursor-pointer active:scale-95 shrink-0 whitespace-nowrap"
        >
          <LogOut size={14} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
          <span>Sair</span>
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
  );
}
