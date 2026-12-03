"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

export function StorefrontChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return <>{children}</>;
  }
  if (
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password"
  ) {
    return <>{children}</>;
  }

  return (
    <>
      {header}
      <div key={pathname} className="storefront-route-motion">
        <span aria-hidden="true" className="storefront-route-motion__scan" />
        {children}
      </div>
      {footer}
    </>
  );
}
