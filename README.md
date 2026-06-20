# 🍽️ Cafe-Resto Self-Order App

Aplikasi pemesanan mandiri (self-order) untuk kafe dan restoran berbasis web yang modern, cepat, dan responsif. Pelanggan bisa langsung memesan dari meja mereka, sementara staff dapat mengelola menu dan memantau pesanan secara *real-time*.

---

## 🚀 Fitur Utama

### 🧑‍🍳 Sisi Pelanggan (User)

* **Self-Ordering:** Pelanggan dapat menjelajahi menu dan langsung melakukan pemesanan.
* **Keranjang Belanja:** Manajemen pesanan yang interaktif sebelum *checkout*.

### 🧑‍💼 Sisi Staff / Admin

* **Manajemen Menu:** Update ketersediaan menu (stok ada/habis) secara instan.
* **Manajemen Pesanan:** Mengubah status orderan (misal: *Pending* ➡️ *Cooking* ➡️ *Served*).

---

## 🛠️ Tech Stack (Teknologi)

Aplikasi ini dibangun menggunakan kombinasi teknologi modern untuk performa maksimal dan pengalaman developer yang nyaman:

* **Framework:** [TanStack Start](https://tanstack.com/router/v1/docs/start/overview) (Full-stack React framework yang super cepat)
* **State Management & Data Fetching:** [TanStack Query](https://tanstack.com/query/latest) & [Zustand](https://github.com/pmndrs/zustand) (untuk *client-state* keranjang belanja)
* **Database & ORM:** [LibSQL / Turso](https://turso.tech/) dengan [Drizzle ORM](https://orm.drizzle.team/)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Validation:** [Zod](https://zod.dev/) (Skema validasi data yang aman dari ujung ke ujung)

---

## 🏃‍♂️ Cara Menjalankan Project di Lokal

### Prasyarat

Pastikan kamu sudah menginstal:

* [Node.js](https://nodejs.org/) (versi 18+)
* Akun [Turso](https://turso.tech/) (atau menggunakan LibSQL lokal untuk *development*)

### Langkah-Langkah

1. **Clone Repositori**

```bash
   git clone [https://github.com/username/repo-kamu.git](https://github.com/username/repo-kamu.git)
   cd repo-kamu