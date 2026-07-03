// =============================================
// ROOT HTML LAYOUT - Main Wrapper for All Pages
// =============================================
// This file acts as the root HTML wrapper for your entire application!
// It's similar to the base HTML structure that wraps all your pages.
// Everything inside here will be present on every single page of your app!
// =============================================

import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/toaster";
import { AuthProvider } from "@/hooks/use-auth";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "The Eleven Squad - Study Together. Grow Together. Crack Together.",
  description:
    "The Eleven Squad helps students plan, study, collaborate, and stay consistent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased",
          inter.variable
        )}
      >
        <AuthProvider>
          {/* All your page content goes here (the 'children' prop) */}
          {children}
          <Toaster />
        </AuthProvider>
      </body>
    </html>
  );
}
