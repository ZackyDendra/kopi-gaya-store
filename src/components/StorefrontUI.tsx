"use client";

import React from "react";
import {
  House,
  Coffee,
  Croissant,
  ShoppingBag,
  Search,
  Heart,
  CreditCard,
  Truck,
  Package,
  ChartNoAxesCombined,
  Settings,
  CheckCircle2,
  LayoutDashboard,
  ClipboardList,
  Boxes,
  FileBarChart2,
  Users,
  LogOut,
  Menu,
  X,
  Star,
  Sparkles,
} from "lucide-react";

export const KopiIcons = {
  Home: House,
  Coffee,
  Croissant,
  Bag: ShoppingBag,
  Search,
  Heart,
  Payment: CreditCard,
  Shipping: Truck,
  Stock: Package,
  Stats: ChartNoAxesCombined,
  Settings,
  Dashboard: LayoutDashboard,
  Orders: ClipboardList,
  Inventory: Boxes,
  Report: FileBarChart2,
  Customers: Users,
  Logout: LogOut,
  Menu,
  Close: X,
  Star,
  Sparkles,
};

export function ToastBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-5 z-50 flex items-center gap-2.5 rounded-2xl bg-[#321B12] px-4 py-3 text-sm font-medium text-[#F7F0E7] shadow-xl border border-[#D8B995]/30 transition-all duration-300"
    >
      <CheckCircle2 className="h-4 w-4 text-[#89927A] shrink-0" strokeWidth={2} />
      <span>{message}</span>
    </div>
  );
}

export function ProductGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="rounded-3xl bg-white/80 p-3.5 border border-[#321B12]/10 animate-pulse"
        >
          <div className="h-44 w-full rounded-2xl bg-[#E9C6B4]/45 mb-3.5" />
          <div className="h-3 w-16 rounded-full bg-[#D8B995]/50 mb-2" />
          <div className="h-5 w-3/4 rounded bg-[#321B12]/15 mb-2" />
          <div className="h-4 w-full rounded bg-[#321B12]/10 mb-4" />
          <div className="flex items-center justify-between">
            <div className="h-5 w-24 rounded bg-[#321B12]/15" />
            <div className="h-9 w-24 rounded-full bg-[#D8B995]/50" />
          </div>
        </div>
      ))}
    </div>
  );
}