import Link from "next/link";

export function Hero({ hasResume }: { hasResume: boolean }) {
  return (
    <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] px-5 py-8 sm:px-8 sm:py-10 animate-slide-up">
      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="blob blob-ember -top-20 -right-20 w-72 h-72" style={{ filter: "blur(100px)" }} />
        <div className="blob blob-moss -bottom-20 -left-20 w-64 h-64" style={{ filter: "blur(100px)" }} />
      </div>
      
      <div className="relative max-w-2xl">
        <h1 className="hero-title font-display text-[clamp(2.1rem,6vw,3.6rem)] font-semibold leading-[1.02] text-slate-100 animate-fade-in">
          Know your best-fit roles before the deadline.
        </h1>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base animate-slide-up-sm stagger-1">
          Daily-fresh IIT Bombay placement postings, ranked against your resume — with an
          explainable match, eligibility check, and chance rating.
        </p>
        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center animate-slide-up-sm stagger-2">
          <Link
            href="/resume"
            prefetch={false}
            className="flex min-h-11 items-center justify-center rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600 glow-ember"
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
        <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 animate-fade-in stagger-3">
          <span>No sign-in</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Resume stays on this device</span>
          <span aria-hidden="true" className="text-slate-600">·</span>
          <span>Refreshed daily</span>
        </p>
        
        {/* Decorative illustration */}
        <div className="mt-10 absolute right-0 top-1/2 -translate-y-1/2 hidden lg:block animate-float" aria-hidden="true">
          <svg 
            className="illustration text-indigo-500/30" 
            viewBox="0 0 200 200" 
            fill="none" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ff6b4a" stopOpacity="0.3"/>
                <stop offset="100%" stopColor="#9bd97a" stopOpacity="0.1"/>
              </linearGradient>
            </defs>
            <circle cx="100" cy="100" r="85" stroke="url(#grad1)" strokeWidth="2" strokeDasharray="8,12" className="animate-rotate-slow"/>
            <circle cx="100" cy="100" r="55" stroke="#ff6b4a" strokeWidth="1.5" strokeDasharray="4,8" className="animate-rotate-slow" style={{ animationDirection: "reverse" }}/>
            <path d="M100 30 L100 55" stroke="#ff6b4a" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
            <path d="M100 145 L100 170" stroke="#ff6b4a" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
            <path d="M30 100 L55 100" stroke="#9bd97a" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
            <path d="M145 100 L170 100" stroke="#9bd97a" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
            <circle cx="100" cy="100" r="18" fill="#ff6b4a" opacity="0.2"/>
            <circle cx="100" cy="100" r="8" fill="#ff6b4a" opacity="0.4"/>
            {/* Small accent dots */}
            <circle cx="60" cy="60" r="3" fill="#ff6b4a" opacity="0.4" className="animate-pulse-soft" style={{ animationDelay: "0s" }}/>
            <circle cx="140" cy="60" r="2" fill="#9bd97a" opacity="0.4" className="animate-pulse-soft" style={{ animationDelay: "0.5s" }}/>
            <circle cx="140" cy="140" r="3" fill="#f2b45a" opacity="0.4" className="animate-pulse-soft" style={{ animationDelay: "1s" }}/>
            <circle cx="60" cy="140" r="2" fill="#ff6b4a" opacity="0.4" className="animate-pulse-soft" style={{ animationDelay: "1.5s" }}/>
          </svg>
        </div>
      </div>
    </section>
  );
}
