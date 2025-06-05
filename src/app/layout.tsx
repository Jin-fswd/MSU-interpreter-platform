import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ClientInitAOS from "@/components/ClientInitAOS";
import { Toaster } from "@/components/ui/sonner"

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UTIP",
  description: "UTIP - Your Platform",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className={`${inter.className} min-h-screen flex flex-col`}>
        <ClientInitAOS />
        <Header />
        <Toaster position="top-right" />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
