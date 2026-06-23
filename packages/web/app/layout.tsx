// claudemd-gen — Auteur : Aurélien Moote - Moo - 2026 — Licence MIT
import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Wand2, User } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CLAUDE.md Generator",
  description:
    "Generate structured, customizable CLAUDE.md files for your projects",
};

function NavBar() {
  return (
    <nav
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        borderColor: "var(--color-border)",
        backgroundColor: "color-mix(in srgb, var(--color-bg) 85%, transparent)",
      }}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-lg">
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: "var(--color-primary)" }}
            >
              <FileText className="h-4 w-4 text-white" />
            </div>
            <span>claudemd-gen</span>
          </Link>
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--color-text-secondary)" }}
            >
              Home
            </Link>
            <Link
              href="/generate"
              className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--color-text-secondary)" }}
            >
              <Wand2 className="h-4 w-4" />
              Generate
            </Link>
            <Link
              href="/profiles"
              className="flex items-center gap-1.5 text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: "var(--color-text-secondary)" }}
            >
              <User className="h-4 w-4" />
              Profiles
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <NavBar />
        <main>{children}</main>
      </body>
    </html>
  );
}
