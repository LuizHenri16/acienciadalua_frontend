"use client";

import { createContext, useContext, type ReactNode } from "react";

interface AdminProfileContextValue {
  displayName: string;
}

const AdminProfileContext = createContext<AdminProfileContextValue>({
  displayName: "Administrador",
});

export function AdminProfileProvider({
  displayName,
  children,
}: {
  displayName: string;
  children: ReactNode;
}) {
  return (
    <AdminProfileContext.Provider value={{ displayName }}>
      {children}
    </AdminProfileContext.Provider>
  );
}

export function useAdminProfile(): AdminProfileContextValue {
  return useContext(AdminProfileContext);
}
