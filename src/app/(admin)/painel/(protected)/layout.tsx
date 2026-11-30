import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { ADMIN_SIGNIN_ROUTE } from "@/lib/auth/routes";
import { getValidAdminServerToken } from "@/lib/auth/server-session";
import { AdminShell } from "@/components/admin/layout/admin-shell";

export default async function ProtectedAdminLayout({
  children,
}: {
  children: ReactNode;
}) {
  const token = await getValidAdminServerToken();

  if (!token) {
    redirect(ADMIN_SIGNIN_ROUTE);
  }

  return <AdminShell>{children}</AdminShell>;
}
