import type React from "react";
import { AdminLayout } from "@/components/admin/AdminLayout";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  return <AdminLayout>{children}</AdminLayout>;
}
