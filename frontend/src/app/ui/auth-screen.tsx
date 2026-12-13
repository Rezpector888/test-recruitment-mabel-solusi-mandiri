import type { ReactNode } from "react";
import Link from "next/link";
import { AuthForm } from "./auth-form";
import { SiteHeader } from "./site-header";

export function AuthScreen({
  mode,
  children,
}: {
  mode: "login" | "register";
  children?: ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      <main className="auth-main">
        <section className="auth-card" aria-labelledby="auth-title">
          <nav className="auth-navigation" aria-label="Akses akun">
            <Link href="/login" aria-current={mode === "login" ? "page" : undefined}>
              Masuk
            </Link>
            <Link href="/register" aria-current={mode === "register" ? "page" : undefined}>
              Daftar
            </Link>
          </nav>
          <h1 id="auth-title">{mode === "login" ? "Masuk ke akun" : "Buat akun"}</h1>
          {children}
          <AuthForm mode={mode} />
        </section>
      </main>
    </>
  );
}
