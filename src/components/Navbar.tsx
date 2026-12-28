"use client";

import Link from "next/link";
import { ShoppingBag, ShieldCheck, Store, Sparkles } from "lucide-react";

interface NavbarProps {
  mode: "customer" | "admin";
  cartCount?: number;
  onOpenCart?: () => void;
}

export default function Navbar({ mode, cartCount = 0, onOpenCart }: NavbarProps) {
  return (
    <header className="sticky top-3 z-40 mx-auto max-w-6xl px-4">
      <div className="glass-nav luxury-shadow flex items-center justify-between rounded-full border border-gold/25 px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-espresso text-gold">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <p className="font-serif text-xl font-bold leading-none tracking-wide text-espresso">
              Kopi &amp; Gaya
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-espresso/60">
              Luxury &amp; Cute Store
            </p>
          </div>
        </Link>

        <nav className="flex items-center gap-2">
          <Link
            href="/"
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === "customer"
                ? "bg-espresso text-ivory shadow-sm"
                : "text-espresso/70 hover:bg-blush/50"
            }`}
          >
            <Store className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Customer</span>
          </Link>

          <Link
            href="/admin"
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
              mode === "admin"
                ? "bg-espresso text-ivory shadow-sm"
                : "text-espresso/70 hover:bg-blush/50"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Admin Panel</span>
          </Link>

          {mode === "customer" && onOpenCart && (
            <button
              onClick={onOpenCart}
              className="relative ml-1 flex h-9 w-9 items-center justify-center rounded-full bg-blush text-espresso transition hover:scale-105 hover:bg-gold/40"
              aria-label="Keranjang Belanja"
            >
              <ShoppingBag className="h-4 w-4" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-espresso text-[10px] font-bold text-ivory">
                  {cartCount}
                </span>
              )}
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
