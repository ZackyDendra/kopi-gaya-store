"use client";

import React, { useState } from "react";
import { Coffee, ShieldCheck, User, X } from "lucide-react";
import { loginUser, registerUser, type AuthUser, type UserRole } from "@/lib/auth";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: (user: AuthUser) => void;
}

export default function AuthModal({ open, onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [role, setRole] = useState<UserRole>("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "login") {
      const res = loginUser(email, password);
      if (!res.ok) {
        setError(res.message);
        return;
      }
      onSuccess(res.user);
      onClose();
      return;
    }

    const res = registerUser({ name, email, password, role });
    if (!res.ok) {
      setError(res.message);
      return;
    }
    onSuccess(res.user);
    onClose();
  };

  const quickDemo = (demoEmail: string, demoPass: string) => {
    const res = loginUser(demoEmail, demoPass);
    if (res.ok) {
      onSuccess(res.user);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#321B12]/15 bg-[#F7F0E7] p-6 text-[#321B12] shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#321B12] text-[#F7F0E7]">
              <Coffee className="h-4 w-4" />
            </div>
            <div>
              <h2 className="font-serif-display text-xl font-semibold leading-none">
                {mode === "login" ? "Masuk Akun" : "Daftar Akun Baru"}
              </h2>
              <p className="text-[11px] text-[#321B12]/65 mt-0.5">Customer &amp; Admin Kopi &amp; Gaya</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 hover:bg-[#321B12]/10"
            aria-label="Tutup modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch */}
        <div className="grid grid-cols-2 gap-1 rounded-2xl bg-white p-1 border border-[#321B12]/10 mb-4">
          <button
            type="button"
            onClick={() => {
              setMode("login");
              setError(null);
            }}
            className={`rounded-xl py-1.5 text-xs font-semibold transition ${
              mode === "login" ? "bg-[#321B12] text-[#F7F0E7]" : "text-[#321B12]/75"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("register");
              setError(null);
            }}
            className={`rounded-xl py-1.5 text-xs font-semibold transition ${
              mode === "register" ? "bg-[#321B12] text-[#F7F0E7]" : "text-[#321B12]/75"
            }`}
          >
            Register
          </button>
        </div>

        {/* Demo 1-Klik */}
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            type="button"
            onClick={() => quickDemo("naya@kopigaya.id", "Password123!")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#321B12]/15 bg-white py-2 text-xs font-medium hover:bg-[#E9C6B4]/30"
          >
            <User className="h-3.5 w-3.5" />
            Demo Customer
          </button>
          <button
            type="button"
            onClick={() => quickDemo("admin@kopigaya.id", "Admin123!")}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-[#321B12]/15 bg-white py-2 text-xs font-medium hover:bg-[#E9C6B4]/30"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            Demo Admin
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === "register" && (
            <>
              <div>
                <label className="block text-xs font-medium mb-1">Nama Lengkap</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="Nama kamu"
                  className="w-full rounded-xl border border-[#321B12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#321B12] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Peran Akun</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as UserRole)}
                  className="w-full rounded-xl border border-[#321B12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#321B12] focus:outline-none"
                >
                  <option value="customer">Customer (Pelanggan)</option>
                  <option value="admin">Admin (Pengelola Kedai)</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-medium mb-1">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="nama@email.com"
              className="w-full rounded-xl border border-[#321B12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#321B12] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-[#321B12]/15 bg-white px-3.5 py-2 text-sm focus:border-[#321B12] focus:outline-none"
            />
          </div>

          {error && (
            <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose-800">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-full bg-[#321B12] py-2.5 text-sm font-medium text-[#F7F0E7] hover:bg-[#321B12]/90"
          >
            {mode === "login" ? "Masuk Sekarang" : "Buat Akun"}
          </button>
        </form>
      </div>
    </div>
  );
}