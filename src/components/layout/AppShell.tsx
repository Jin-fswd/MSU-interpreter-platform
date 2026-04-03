"use client";

import { usePathname } from "next/navigation";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ClientInitAOS from "@/components/ClientInitAOS";
import { Toaster } from "@/components/ui/sonner";

type AppShellProps = {
  children: React.ReactNode;
};

export default function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const isMaintenancePage = pathname === "/maintenance";

  return (
    <>
      {!isMaintenancePage && <ClientInitAOS />}
      {!isMaintenancePage && <Header />}
      <Toaster position="top-right" />
      <main className="flex-1">{children}</main>
      {!isMaintenancePage && <Footer />}
    </>
  );
}
