import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import Link from "next/link";
import { BottomNav } from "@/components/BottomNav";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "JobMatch — IITB Placement Favourability",
  description:
    "Daily-refreshed IIT Bombay placement postings, scored against your resume with an explainable favourability rating.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#070b14",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let content = children;
  if (process.env.PAGES_EXPORT === "1") {
    const { ResumeProvider } = await import("@/components/ResumeProvider");
    content = <ResumeProvider>{children}</ResumeProvider>;
  }

  return (
    <html lang="en" className={`${inter.variable} ${fraunces.variable}`}>
      <body className="min-h-dvh font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-indigo-500 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#170d09]"
        >
          Skip to content
        </a>
        <header className="sticky top-0 z-20 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-md">
          <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-500 font-display text-sm font-semibold text-[#170d09] shadow-[0_8px_24px_-10px_rgba(255,107,74,0.9)]">
                JM
              </span>
              <span className="flex flex-col leading-none">
                <span className="font-display text-base font-semibold tracking-tight text-slate-100">
                  JobMatch
                </span>
                <span className="mt-1 text-[10px] uppercase tracking-[0.18em] text-slate-500">
                  IITB placements
                </span>
              </span>
            </Link>
            <nav className="hidden items-center gap-1 text-sm sm:flex">
              <Link
                href="/"
                prefetch={false}
                className="rounded-lg px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Dashboard
              </Link>
              <Link
                href="/resume"
                prefetch={false}
                className="rounded-lg px-3 py-1.5 text-slate-300 transition hover:bg-white/5 hover:text-white"
              >
                Resume
              </Link>
            </nav>
          </div>
        </header>
        <main
          id="main"
          className="mx-auto max-w-6xl px-4 pb-6 pt-5 sm:pb-8 sm:pt-8"
        >
          {content}
        </main>
        <footer className="mx-auto max-w-6xl border-t border-white/5 px-4 pb-24 pt-5 text-xs leading-relaxed text-slate-500 sm:pb-10">
          Data is scraped from the public IIT Bombay placement portal and scored locally. No
          credentials are stored.
        </footer>
        <BottomNav />
      </body>
    </html>
  );
}
