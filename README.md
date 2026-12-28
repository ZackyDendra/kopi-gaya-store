# Kopi & Gaya Store — Next.js E-Commerce (Customer + Admin)

Aplikasi e-commerce siap deploy ke Vercel menggunakan **Next.js 14 (App Router)**, **TypeScript**, dan **Tailwind CSS** dengan estetika *Luxury, Cute & Modern*.

## Fitur Utama
- **Customer Storefront (`/`)**: Katalog produk, filter kategori, pencarian, keranjang belanja (Cart Drawer), dan checkout yang memotong stok otomatis.
- **Admin Dashboard (`/admin`)**: Ringkasan pendapatan/pesanan, kelola status pesanan, tambah & hapus produk (CRUD), serta tab Tutorial.
- **Sinkronisasi Real-Time**: Menggunakan `localStorage` sehingga tidak perlu setup database awal untuk langsung demo di Vercel.

## Cara Menjalankan di Lokal
```bash
npm install
npm run dev
```
Buka `http://localhost:3000` (Customer) dan `http://localhost:3000/admin` (Admin).

## Cara Deploy ke Vercel
1. Upload/push folder ini ke GitHub.
2. Buka [vercel.com](https://vercel.com), login, lalu klik **Add New Project**.
3. Import repository tersebut.
4. Klik **Deploy** (konfigurasi Next.js terdeteksi otomatis).
