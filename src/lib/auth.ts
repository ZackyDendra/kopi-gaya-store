"use client";

export type UserRole = "customer" | "admin";

export interface AuthUser {
  name: string;
  email: string;
  role: UserRole;
}

const USERS_KEY = "kopi_gaya_users_v1";
const SESSION_KEY = "kopi_gaya_session_v1";

interface StoredUser extends AuthUser {
  password: string;
}

const DEFAULT_USERS: StoredUser[] = [
  {
    name: "Admin Kopi & Gaya",
    email: "admin@kopigaya.id",
    password: "Admin123!",
    role: "admin",
  },
  {
    name: "Naya Customer",
    email: "naya@kopigaya.id",
    password: "Password123!",
    role: "customer",
  },
];

function readUsers(): StoredUser[] {
  if (typeof window === "undefined") return DEFAULT_USERS;
  try {
    const raw = window.localStorage.getItem(USERS_KEY);
    if (!raw) {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
      return DEFAULT_USERS;
    }
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_USERS;
  } catch {
    return DEFAULT_USERS;
  }
}

export function getSessionUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function loginUser(
  email: string,
  password: string
): { ok: true; user: AuthUser } | { ok: false; message: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const users = readUsers();
  const found = users.find(
    (u) => u.email.toLowerCase() === normalizedEmail && u.password === password
  );
  if (!found) {
    return { ok: false, message: "Email atau kata sandi tidak cocok." };
  }
  const session: AuthUser = { name: found.name, email: found.email, role: found.role };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function registerUser(params: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): { ok: true; user: AuthUser } | { ok: false; message: string } {
  const name = params.name.trim();
  const email = params.email.trim().toLowerCase();
  if (!name || !email || params.password.length < 6) {
    return { ok: false, message: "Lengkapi nama, email, dan password minimal 6 karakter." };
  }
  const users = readUsers();
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return { ok: false, message: "Email sudah terdaftar." };
  }
  const nextUsers: StoredUser[] = [
    ...users,
    { name, email, password: params.password, role: params.role },
  ];
  window.localStorage.setItem(USERS_KEY, JSON.stringify(nextUsers));
  const session: AuthUser = { name, email, role: params.role };
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  return { ok: true, user: session };
}

export function logoutUser() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(SESSION_KEY);
}