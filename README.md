# Visit Flow

Visit Flow adalah aplikasi untuk mencatat aktivitas kunjungan dan mengelola data entitas B2B dan B2G. Pengguna dapat mendaftar, masuk, melihat daftar pengguna, menambahkan entitas dan aktivitas, serta menyaring daftar kunjungan berdasarkan segmen, status, dan rentang tanggal.

## Tech stack dan alasan pemilihan

| Bagian | Teknologi | Alasan pemilihan |
| --- | --- | --- |
| Backend | NestJS 12 dan TypeScript | Saya sudah terbiasa menggunakan NestJS sejak 2022. Saya memilihnya karena sudah familiar dengan cara memisahkan tanggung jawab antara modul, controller, dan service saat membangun REST API. |
| Frontend | Next.js 16, React 19, TypeScript, dan Tailwind CSS 4 | Saat ini Next.js adalah satu-satunya framework frontend yang saya pahami. Pengalaman saya menggunakannya masih terbatas. Proyek ini memakai App Router untuk mengatur halaman dan Tailwind CSS untuk styling. |
| Database | Prisma ORM 7 dan SQLite | Prisma menyediakan skema, migrasi, dan client dengan tipe TypeScript. SQLite menyimpan data di satu file sehingga aplikasi bisa dijalankan secara lokal tanpa menyiapkan server database terpisah. |
| Validasi dan autentikasi | Zod dan `@nestjs/authentication` | Zod memvalidasi data yang masuk ke API. `@nestjs/authentication` menangani autentikasi dengan access token JWT. |
| Pengujian backend | Jest dan Supertest | Keduanya digunakan untuk menguji respons endpoint REST API secara end-to-end. |

## Kontribusi pengembangan

| Bagian | Saya | AI | Rincian |
| --- | --- | --- | --- |
| Backend | Sekitar 75% | Sekitar 25% | Saya mengerjakan sebagian besar implementasi backend. AI membantu menyusun skema Prisma, mengimplementasikan autentikasi, dan merapikan kode. |
| Frontend | Sekitar 25% | Sekitar 75% | AI mengerjakan sebagian besar implementasi frontend. Saya mengerjakan bagian pembuatan modul baru dan memperbaiki tabel serta filter. |
| Implementasi aplikasi secara keseluruhan | Sekitar 50% | Sekitar 50% | Perkiraan ini memberi bobot yang sama pada backend dan frontend. |

Saya memilih sendiri NestJS dan Next.js. Codex menulis README ini berdasarkan penjelasan saya tentang pilihan teknologi dan pembagian pekerjaan.

## Menjalankan aplikasi secara lokal

Gunakan Node.js 24 dan npm. Backend ada di `backend/` dan frontend ada di `frontend/`.

### Backend

Buat `backend/.env` dengan isi berikut. Ganti nilai `JWT_SECRET` dengan hasil perintah pembuat secret di bawahnya.

```dotenv
DATABASE_URL="file:./dev.db"
JWT_SECRET="ganti-dengan-secret-lokal"
```

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Jalankan dari root repositori.

```sh
cd backend
npm ci
node -e "require('node:fs').appendFileSync('dev.db', '')"
npx prisma migrate deploy --config prisma7.config.ts
npx prisma generate --config prisma7.config.ts
npm run start:dev
```

Backend berjalan di `http://127.0.0.1:4000`. Untuk mengisi database lokal baru dengan akun demo dan data awal entitas, jalankan `npm run db:seed` dari `backend/` setelah migrasi dan pembuatan Prisma Client.

```bash
npm run db:seed
```

Setelah proses seeding selesai, gunakan akun berikut:

| Credential | Value |
| --- | --- |
| Email | admin@example.com |
| Password | admin123 |
| Login URL | http://localhost:3001/login |

Email akun demo dapat disesuaikan melalui
environment variable `DEMO_EMAIL`.

Akun demo hanya digunakan untuk pengujian
aplikasi secara lokal, bukan untuk production.

Access token berlaku selama 15 menit.
Silakan login kembali apabila token kedaluwarsa.

### Frontend

Buka terminal kedua dari root repositori.

```sh
cd frontend
npm ci
npm run dev -- --port 3001
```

Buka [http://localhost:3001](http://localhost:3001), pilih **Daftar** untuk membuat akun, lalu masuk. Jika alamat backend berbeda, isi `BACKEND_URL` di `frontend/.env.local` dengan alamat backend yang digunakan.
