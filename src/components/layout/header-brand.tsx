"use client";

import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";

export const HEADER_ACTIVE_PILL_CLASS =
  "bg-linear-to-b from-white/28 via-white/12 to-white/8 backdrop-blur-md backdrop-saturate-150 border border-white/25 shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-1px_2px_rgba(109,213,202,0.18),0_4px_14px_rgba(10,8,35,0.3)]";

export const HEADER_MOBILE_ACTIVE_PILL_CLASS =
  "bg-linear-to-b from-white/24 via-white/12 to-white/8 border border-white/20 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)]";

export function HeaderBrand({
  isScrolled,
  href = "/",
  ariaLabel = "A Ciência da Lua",
  onClick,
}: {
  isScrolled: boolean;
  href?: string;
  ariaLabel?: string;
  onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void;
}) {
  const className = `flex flex-row items-center py-1 cursor-pointer shrink-0 transition-all duration-300 ease-out ${
    isScrolled ? "gap-0 sm:gap-2" : "gap-1.5 sm:gap-2"
  }`;

  const content = (
    <>
      <Image
        src="/logo.webp"
        alt="A Ciência da Lua - logo"
        width={36}
        height={36}
        className="w-7 h-7 sm:w-9 sm:h-9 shrink-0"
      />
      <Image
        src="/wordmark.webp"
        alt=""
        aria-hidden="true"
        width={575}
        height={62}
        sizes="(min-width: 1024px) 250px, (min-width: 640px) 210px, 155px"
        className={`w-[130px] min-[380px]:w-[155px] sm:w-[210px] lg:w-[250px] h-auto overflow-hidden inline-block transition-all duration-300 ease-out ${
          isScrolled
            ? "max-w-0 opacity-0 sm:max-w-[250px] sm:opacity-100"
            : "max-w-[250px] opacity-100"
        }`}
      />
    </>
  );

  if (href.startsWith("#")) {
    return (
      <a href={href} onClick={onClick} className={className} aria-label={ariaLabel}>
        {content}
      </a>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={className} aria-label={ariaLabel}>
      {content}
    </Link>
  );
}

export function FloatingHeaderShell({
  isScrolled,
  navLabel,
  children,
  drawer,
}: {
  isScrolled: boolean;
  navLabel: string;
  children: ReactNode;
  drawer?: ReactNode;
}) {
  return (
    <header
      className={`w-full fixed top-0 left-0 right-0 z-50 transition-all duration-300 ease-out ${
        isScrolled
          ? "px-3 sm:px-6 pt-3"
          : "px-0 pt-0 bg-linear-to-b from-marinho/75 to-transparent"
      }`}
    >
      <nav
        aria-label={navLabel}
        className={`mx-auto flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300 ease-out ${
          isScrolled
            ? "max-w-6xl px-3 sm:px-6 py-2 squircle-border bg-marinho/90 backdrop-blur-md mobile-no-blur border border-white/12 shadow-[0_8px_32px_rgba(10,8,35,0.35)]"
            : "max-w-7xl px-4 sm:px-10 lg:px-14 py-3 squircle-border-sm border border-transparent bg-transparent"
        }`}
      >
        {children}
      </nav>
      {drawer}
    </header>
  );
}
