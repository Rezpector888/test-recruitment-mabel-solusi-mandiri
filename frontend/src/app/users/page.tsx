import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { backendRequest, getAccessToken } from "@/lib/backend";
import { ModuleShell } from "../ui/module-shell";

export const metadata: Metadata = { title: "Pengguna" };

type User = {
  id: string;
  email: string;
  createdAt: string;
};

const dateFormat = new Intl.DateTimeFormat("id-ID", {
  dateStyle: "medium",
  timeZone: "Asia/Jakarta",
});

export default function UsersPage() {
  return (
    <Suspense fallback={<p className="module-loading" role="status">Memuat daftar pengguna…</p>}>
      <UserDirectory />
    </Suspense>
  );
}

async function UserDirectory() {
  const token = await getAccessToken();
  if (!token) redirect("/login");

  const response = await backendRequest("/users", {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response?.status === 401) redirect("/login");

  const data = response?.ok ? await response.json().catch(() => null) : null;
  const users: User[] | null = Array.isArray(data) ? data : null;

  return (
    <ModuleShell activeModule="/users">
      <h1 id="users-title">Daftar pengguna</h1>
      {users ? (
        <div className="table-panel" role="region" aria-labelledby="users-title" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th scope="col">Email</th>
                <th scope="col">ID pengguna</th>
                <th scope="col">Tanggal daftar</th>
              </tr>
            </thead>
            <tbody>
              {users.length === 0 && (
                <tr>
                  <td colSpan={3} className="empty-state">Belum ada pengguna.</td>
                </tr>
              )}
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="user-email">{user.email}</td>
                  <td className="user-id">{user.id}</td>
                  <td><time dateTime={user.createdAt}>{dateFormat.format(new Date(user.createdAt))}</time></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="message error-message" role="alert">
          Daftar pengguna gagal dimuat. Muat ulang halaman untuk mencoba lagi.
        </p>
      )}
    </ModuleShell>
  );
}
