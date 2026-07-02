import type { Metadata } from "next";
import Link from "next/link";
import { ToastProvider } from "@/components/ToastProvider";
import "./globals.css";

export const metadata: Metadata = {
  title: "Housing Portal",
  description: "Unified portal for housing prediction and market analysis"
};

const navItems = [
  { href: "/estimator", label: "Estimator" },
  { href: "/market", label: "Market Analysis" }
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <ToastProvider>
          <header className="border-b border-line bg-white">
            <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
              <Link href="/" className="text-xl font-semibold text-ink">
                Housing Price Portal
              </Link>
              <nav aria-label="Primary navigation" className="flex gap-2">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="focus-ring rounded-md border border-line px-3 py-2 text-sm font-medium text-ink transition hover:border-teal hover:text-teal"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </header>
          <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
        </ToastProvider>
      </body>
    </html>
  );
}
