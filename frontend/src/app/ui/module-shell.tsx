import type { ReactNode } from "react";
import Link from "next/link";
import { logout } from "../auth-actions";
import { SiteHeader } from "./site-header";

const modules = [
  { href: "/users", label: "Pengguna" },
  { href: "/entities", label: "Entitas" },
  { href: "/activities", label: "Aktivitas" },
] as const;

export function ModuleShell({
  activeModule,
  children,
}: {
  activeModule: (typeof modules)[number]["href"];
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader>
        <form action={logout}>
          <button className="secondary-button" type="submit">Keluar</button>
        </form>
      </SiteHeader>
      <div className="module-layout">
        <aside>
          <nav className="module-sidebar" aria-labelledby="module-nav-title">
            <p id="module-nav-title" className="module-sidebar-title">Modul</p>
            <ul className="module-links">
              {modules.map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} aria-current={href === activeModule ? "page" : undefined}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <main className="module-content">{children}</main>
      </div>
    </>
  );
}
