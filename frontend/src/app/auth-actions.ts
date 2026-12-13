"use server";

import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { backendRequest, sessionCookie } from "@/lib/backend";

const backendError = "Layanan akun belum bisa dihubungi. Coba lagi sebentar.";

export async function login(_previousError: string | null, formData: FormData) {
  const result = await submitCredentials("login", formData);
  if (typeof result === "string") return result;

  const session = await result.json().catch(() => null);
  if (
    typeof session?.accessToken !== "string" ||
    !session.accessToken ||
    !Number.isSafeInteger(session.expiresIn) ||
    session.expiresIn <= 0
  ) {
    return backendError;
  }

  (await cookies()).set(sessionCookie, session.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: session.expiresIn,
  });

  redirect("/users", RedirectType.replace);
}

export async function register(_previousError: string | null, formData: FormData) {
  const result = await submitCredentials("register", formData);
  if (typeof result === "string") return result;

  redirect("/login?registered=1", RedirectType.replace);
}

export async function logout() {
  (await cookies()).delete(sessionCookie);
  redirect("/login", RedirectType.replace);
}

async function submitCredentials(mode: "login" | "register", formData: FormData) {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || !email.trim() || email.trim().length > 254) {
    return "Masukkan alamat email yang valid.";
  }

  if (typeof password !== "string" || !password || password.length > 1024) {
    return "Masukkan kata sandi yang valid.";
  }

  if (mode === "register" && password.length < 12) {
    return "Kata sandi harus memiliki minimal 12 karakter.";
  }

  const response = await backendRequest(`/api/auth/${mode}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (response?.ok) return response;
  if (response?.status === 400) return "Periksa kembali email dan kata sandi Anda.";
  if (response?.status === 401 && mode === "login") return "Email atau kata sandi salah.";
  if (response?.status === 409 && mode === "register") return "Email sudah digunakan.";
  return backendError;
}
