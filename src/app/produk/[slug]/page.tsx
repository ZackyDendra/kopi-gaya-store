"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Coffee,
  Droplets,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";

const PRODUCT_CATALOG: Record<
  string,
  {
    name: string;
    category: string;
    price: number;
    rating: number;
    reviews: string;
    description: string;
    image: string;
    recipe: { name: string; amount: string }[];
  }
> = {
  "caramel-oat-latte": {
    name: "Caramel Oat Latte",
    category: "Coffee",
    price: 35000,
    rating: 4.8,
    reviews: "1.2k",
    description:
      "Perpaduan espresso house blend dengan oat milk creamy dan saus karamel panggang yang lembut.",
    image: "/images/caramel-oat-latte.jpg",
    recipe: [
      { name: "Espresso Blend", amount: "18 gr" },
      { name: "Oat Milk / Susu", amount: "150 ml" },
      { name: "Creamer", amount: "20 ml" },
      { name: "Sirup Karamel", amount: "25 ml" },
      { name: "Cup + Lid", amount: "1 pcs" },
    ],
  },
  "strawberry-matcha-cream": {
    name: "Strawberry Matcha Cream",
    category: "Non-Coffee",
    price: 38000,
    rating: 4.8,
    reviews: "892",
    description:
      "Matcha grade seremonial berlapis susu segar dan krim stroberi buatan rumah.",
    image: "/images/strawberry-matcha.jpg",
    recipe: [
      { name: "Matcha Powder", amount: "15 gr" },
      { name: "Susu UHT Full Cream", amount: "160 ml" },
      { name: "Creamer", amount: "25 ml" },
      { name: "Selai Stroberi", amount: "30 ml" },
      { name: "Cup + Lid", amount: "1 pcs" },
    ],
  },
};

const formatIDR = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(n);

export default function ProductDetailPage() {
  const params = useParams();
  const slug = String(params?.slug || "caramel-oat-latte");
  const product = PRODUCT_CATALOG[slug] || PRODUCT_CATALOG["caramel-oat-latte"];

  const [temp, setTemp] = useState<"Iced" | "Hot">("Iced");
  const [size, setSize] = useState<"Regular" | "Large">("Regular");
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);

  const finalPrice = product.price + (size === "Large" ? 6000 : 0);

  return (
    <div className="min-h-screen bg-[#F7F0E7] text-[#321B12] px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#321B12]/75 hover:text-[#321B12] mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Katalog
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 rounded-[28px] border border-[#321B12]/10 bg-white p-5 sm:p-8 shadow-sm">
          {/* Image */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl bg-[#F7F0E7] aspect-[4/3]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => setLiked(!liked)}
                className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 backdrop-blur"
                aria-label="Simpan favorit"
              >
                <Heart className={`h-5 w-5 ${liked ? "fill-[#321B12] text-[#321B12]" : ""}`} />
              </button>
            </div>
          </div>

          {/* Info & Variants */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="rounded-full bg-[#F7F0E7] px-3 py-1 text-xs font-medium">
                  {product.category}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium">
                  <Star className="h-3.5 w-3.5 fill-[#D8B995] text-[#D8B995]" />
                  {product.rating} ({product.reviews} ulasan)
                </span>
              </div>

              <h1 className="font-serif-display text-3xl sm:text-4xl font-semibold">
                {product.name}
              </h1>
              <p className="text-sm text-[#321B12]/70 leading-relaxed">
                {product.description}
              </p>

              <p className="text-2xl font-bold">{formatIDR(finalPrice)}</p>

              {/* Suhu */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#321B12]/60">
                  Penyajian
                </span>
                <div className="flex gap-2">
                  {(["Iced", "Hot"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setTemp(option)}
                      className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                        temp === option
                          ? "bg-[#321B12] text-[#F7F0E7]"
                          : "border border-[#321B12]/15 bg-[#F7F0E7]/60 text-[#321B12]"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {/* Ukuran */}
              <div className="space-y-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#321B12]/60">
                  Ukuran
                </span>
                <div className="flex gap-2">
                  {(["Regular", "Large"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setSize(option)}
                      className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                        size === option
                          ? "bg-[#321B12] text-[#F7F0E7]"
                          : "border border-[#321B12]/15 bg-[#F7F0E7]/60 text-[#321B12]"
                      }`}
                    >
                      {option} {option === "Large" ? "(+Rp 6.000)" : ""}
                    </button>
                  ))}
                </div>
              </div>

              {/* Takaran Bahan Baku per Cup */}
              <div className="rounded-2xl bg-[#F7F0E7]/80 p-4 border border-[#321B12]/10">
                <p className="flex items-center gap-2 text-xs font-semibold mb-2">
                  <Droplets className="h-4 w-4 text-[#89927A]" />
                  Estimasi Pemakaian Bahan Baku per Cup
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.recipe.map((item) => (
                    <span
                      key={item.name}
                      className="rounded-full bg-white px-3 py-1 text-xs border border-[#321B12]/10"
                    >
                      {item.name}: <strong>{item.amount}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Qty + Add */}
            <div className="flex items-center gap-3 pt-2">
              <div className="flex items-center gap-3 rounded-full border border-[#321B12]/15 bg-[#F7F0E7] px-3 py-2">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-1"
                  aria-label="Kurangi"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => q + 1)}
                  className="p-1"
                  aria-label="Tambah"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Link
                href="/checkout"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full bg-[#321B12] px-6 py-3 text-sm font-medium text-[#F7F0E7] transition hover:bg-[#321B12]/90"
              >
                <ShoppingBag className="h-4 w-4" />
                Pesan Sekarang · {formatIDR(finalPrice * qty)}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}