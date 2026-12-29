"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Coffee, House, Search, ShoppingBag, User, LayoutGrid } from "lucide-react";

interface NavbarProps {
  cartCount: number;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onOpenCart: () => void;
}

export default function Navbar({
  cartCount,
  searchQuery,
  onSearchChange,
  onOpenCart,
}: NavbarProps) {
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#321B12]/10 bg-[#F7F0E7]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#321B12] text-[#F7F0E7] transition-transform duration-300 group-hover:scale-105">
              <Coffee className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div className="leading-tight">
              <span className="font-serif-display text-xl font-semibold tracking-tight text-[#321B12] block">
                Kopi &amp; Gaya
              </span>
              <span className="text-[10px] uppercase tracking-[0.2em] text-[#321B12]/60">
                Coffee · Pastry · Lifestyle
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 rounded-full bg-white/75 p-1 border border-[#321B12]/10">
            {[
              { label: "Beranda", href: "/" },
              { label: "Menu", href: "/#katalog" },
              { label: "Admin", href: "/admin" },
            ].map((item) => {
              const active =
                item.href === "/admin"
                  ? pathname.startsWith("/admin")
                  : pathname === "/" && item.href === "/";
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-[#321B12] text-[#F7F0E7]"
                      : "text-[#321B12]/80 hover:bg-[#E9C6B4]/40"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Search + Actions */}
          <div className="flex items-center gap-2.5">
            <div className="relative hidden lg:block w-56">
              <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#321B12]/50" />
              <input
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Cari menu favorit..."
                className="w-full rounded-full border border-[#321B12]/15 bg-white pl-9 pr-3 py-1.5 text-sm text-[#321B12] placeholder:text-[#321B12]/45 focus:border-[#321B12] focus:outline-none"
              />
            </div>

            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#321B12]/15 bg-white text-[#321B12] transition hover:bg-[#321B12] hover:text-[#F7F0E7]"
              aria-label="Buka keranjang"
            >
              <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#321B12] px-1 text-[11px] font-semibold text-[#F7F0E7] ring-2 ring-[#F7F0E7]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-40 flex md:hidden items-center justify-around border-t border-[#321B12]/10 bg-[#F7F0E7]/95 backdrop-blur-md py-2">
        <Link href="/" className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#321B12]">
          <House className="h-4 w-4" />
          Beranda
        </Link>
        <Link href="/#katalog" className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#321B12]/75">
          <LayoutGrid className="h-4 w-4" />
          Menu
        </Link>
        <button
          type="button"
          onClick={onOpenCart}
          className="relative flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#321B12]/75"
        >
          <ShoppingBag className="h-4 w-4" />
          Keranjang
          {cartCount > 0 && (
            <span className="absolute -top-1 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#321B12] px-1 text-[10px] text-[#F7F0E7]">
              {cartCount}
            </span>
          )}
        </button>
        <Link href="/admin" className="flex flex-col items-center gap-0.5 text-[11px] font-medium text-[#321B12]/75">
          <User className="h-4 w-4" />
          Admin
        </Link>
      </nav>
    </>
  );
}