import "server-only";
import { cookies } from "next/headers";

export const sessionCookie = "visit_flow_session";

export async function getAccessToken() {
  return (await cookies()).get(sessionCookie)?.value;
}

export async function backendRequest(path: string, options: RequestInit = {}) {
  const baseUrl = process.env.BACKEND_URL ?? "http://127.0.0.1:4000";

  try {
    return await fetch(`${baseUrl.replace(/\/+$/, "")}${path}`, {
      ...options,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return null;
  }
}
