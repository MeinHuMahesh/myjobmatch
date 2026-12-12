import Link from "next/link";

export function Hero({ hasResume }: { hasResume: boolean }) {
  return (
    <section className="rise-in relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-8 sm:px-8 sm:py-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-28 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(255,107,74,0.22),transparent_70%)]"
      />
      <div className="relative max-w-2xl">
        <h1 className="hero-title font-display text-[clamp(2.1rem,6vw,3.6rem)] font-semibold leading-[1.02] text-slate-100">
          Know your best-fit roles before the deadline.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base">
          Daily-fresh IIT Bombay placement postings, ranked against your resume — with an
          explainable match, eligibility check, and chance rating.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <Link
            href="/resume"
            prefetch={false}
            className="flex min-h-11 items-center justify-center rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600"
          >
            {hasResume ? "Review my resume" : "Match my resume"}
          </Link>
          <a
            href="#openings"
            className="flex min-h-11 items-center justify-center rounded-xl border border-white/15 px-5 py-2.5 text-sm font-medium text-slate-200 transition hover:border-white/25 hover:bg-white/5 active:bg-white/10"
          >
            Browse openings
          </a>
        </div>
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
          <span>No sign-in</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>Resume stays on this device</span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>Refreshed daily</span>
        </p>
      </div>
    </section>
  );
}
