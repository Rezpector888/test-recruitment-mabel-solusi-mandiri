import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthScreen } from "../ui/auth-screen";

export const metadata: Metadata = { title: "Masuk" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthScreen mode="login">
      <Suspense>
        <RegistrationNotice searchParams={searchParams} />
      </Suspense>
    </AuthScreen>
  );
}

async function RegistrationNotice({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  if ((await searchParams).registered !== "1") return null;

  return <p className="message success-message" role="status">Akun berhasil dibuat. Silakan masuk.</p>;
}
