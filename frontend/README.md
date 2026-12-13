# Visit Flow

## Menjalankan aplikasi

Jalankan backend NestJS dari folder `../backend` dengan `npm run start:dev`. Frontend menghubungi backend di `http://127.0.0.1:3000` secara default. Atur `BACKEND_URL` di `.env.local` jika backend menggunakan alamat lain.

Jalankan frontend dari folder ini di port 3001.

```sh
npm run dev -- --port 3001
```

Buka [http://localhost:3001](http://localhost:3001), pilih **Daftar**, lalu masuk untuk membuka tabel **Daftar pengguna**.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
