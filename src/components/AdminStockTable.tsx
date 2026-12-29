"use client";

import React from "react";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

const STOCK_REPORT = [
  { name: "Susu UHT Full Cream", unit: "ml", initial: 10000, used: 3450, min: 2000 },
  { name: "Creamer Kental Manis", unit: "ml", initial: 3000, used: 2620, min: 500 },
  { name: "Biji Kopi / Espresso", unit: "gr", initial: 2000, used: 720, min: 300 },
  { name: "Sirup Gula Aren", unit: "ml", initial: 2500, used: 950, min: 500 },
  { name: "Cup Plastik + Lid", unit: "pcs", initial: 200, used: 48, min: 30 },
];

export default function AdminStockTable() {
  return (
    <div className="rounded-3xl border border-[#321B12]/10 bg-white p-5 sm:p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="font-semibold text-base text-[#321B12]">
            Laporan Pemakaian &amp; Sisa Bahan Baku
          </h2>
          <p className="text-xs text-[#321B12]/60">
            Dihitung otomatis dari transaksi penjualan berdasarkan resep per cup (ml / gr / pcs).
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#321B12]/10 text-xs text-[#321B12]/60">
              <th className="py-2.5 pr-4">Bahan Baku</th>
              <th className="py-2.5 pr-4">Stok Awal</th>
              <th className="py-2.5 pr-4">Terpakai</th>
              <th className="py-2.5 pr-4">Sisa Akhir</th>
              <th className="py-2.5">Status</th>
            </tr>
          </thead>
          <tbody>
            {STOCK_REPORT.map((item) => {
              const remaining = item.initial - item.used;
              const isLow = remaining <= item.min;
              return (
                <tr key={item.name} className="border-b border-[#321B12]/5 last:border-0">
                  <td className="py-3 pr-4 font-semibold">{item.name}</td>
                  <td className="py-3 pr-4 text-[#321B12]/75">
                    {item.initial.toLocaleString("id-ID")} {item.unit}
                  </td>
                  <td className="py-3 pr-4 font-medium text-[#321B12]">
                    {item.used.toLocaleString("id-ID")} {item.unit}
                  </td>
                  <td className="py-3 pr-4 font-bold">
                    {remaining.toLocaleString("id-ID")} {item.unit}
                  </td>
                  <td className="py-3">
                    {isLow ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-800">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Perlu Restock
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#89927A]/20 px-2.5 py-1 text-xs font-semibold text-[#321B12]">
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#89927A]" />
                        Aman
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}