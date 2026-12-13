import type { ReactNode } from "react";
import Link from "next/link";

export function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="site-header">
      <div className="site-header-inner">
        <Link href="/" className="brand">
          Visit Flow
        </Link>
        {children}
      </div>
    </header>
  );
}
