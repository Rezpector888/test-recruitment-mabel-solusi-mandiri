import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Visit Flow", template: "%s | Visit Flow" },
  description: "Akun dan daftar pengguna Visit Flow.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
