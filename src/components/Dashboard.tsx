"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  JobListResult,
  JobSummary,
  ScrapeProgressInfo,
  ScrapeStatusInfo,
} from "@/lib/types";
import { Hero } from "./Hero";
import { JobCard } from "./JobCard";
import { SummaryBar } from "./SummaryBar";
import {
  SearchIcon,
  FilterIcon,
  SlidersIcon,
  XIcon,
  ChevronDownIcon,
  CheckCircleIcon,
  RefreshCwIcon,
  AwardIcon,
} from "./Icons";

const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
});

interface DashboardProps {
  initialData: JobListResult;
  initialStatus: ScrapeStatusInfo;
}

function buildParams(
  filters: {
    query: string;
    minScore: number;
    eligibleOnly: boolean;
    chance: string;
    sort: string;
  },
  offset: number,
): string {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.minScore > 0) params.set("minScore", String(filters.minScore));
  if (filters.eligibleOnly) params.set("eligible", "true");
  if (filters.chance) params.set("chance", filters.chance);
  params.set("sort", filters.sort);
  params.set("offset", String(offset));
  return params.toString();
}

export function Dashboard({ initialData, initialStatus }: DashboardProps) {
  const [jobs, setJobs] = useState<JobSummary[]>(initialData.jobs);
  const [totalJobs, setTotalJobs] = useState(initialData.totalJobs);
  const [eligibleCount, setEligibleCount] = useState(initialData.eligibleCount);
  const [matched, setMatched] = useState(initialData.matched);
  const [hasMore, setHasMore] = useState(initialData.hasMore);
  const [hasResume, setHasResume] = useState(initialData.hasResume);
  const [status, setStatus] = useState<ScrapeStatusInfo>(initialStatus);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [chance, setChance] = useState("");
  const [sort, setSort] = useState("score");
  const [showFilters, setShowFilters] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const isFirstFiltersRun = useRef(true);
  const requestSeq = useRef(0);

  const loadStatus = useCallback(async () => {
    try {
      const response = await fetch("/api/scrape/status", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as ScrapeStatusInfo;
      setStatus(data);
    } catch {
      // status is best-effort
    }
  }, []);

  useEffect(() => {
    const run = () => {
      if (!document.hidden) void loadStatus();
    };
    const initial = setTimeout(run, 0);
    const timer = setInterval(run, 15000);
    document.addEventListener("visibilitychange", run);
    return () => {
      clearTimeout(initial);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", run);
    };
  }, [loadStatus]);

  useEffect(() => {
    if (!fetching) return;
    const timer = setInterval(() => void loadStatus(), 3000);
    return () => clearInterval(timer);
  }, [fetching, loadStatus]);

  useEffect(() => {
    // The server already rendered the first page for the default filters.
    if (isFirstFiltersRun.current) {
      isFirstFiltersRun.current = false;
      return;
    }

    const controller = new AbortController();
    const seq = ++requestSeq.current;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const params = buildParams(
          { query, minScore, eligibleOnly, chance, sort },
          0,
        );
        const response = await fetch(`/api/jobs?${params}`, {
          signal: controller.signal,
          cache: "no-store",
        });
        if (!response.ok) throw new Error("Failed to load jobs.");
        const data = (await response.json()) as JobListResult;
        if (seq !== requestSeq.current) return;
        setJobs(data.jobs);
        setTotalJobs(data.totalJobs);
        setEligibleCount(data.eligibleCount);
        setMatched(data.matched);
        setHasMore(data.hasMore);
        setHasResume(data.hasResume);
        setError(null);
      } catch (caught) {
        if ((caught as Error).name === "AbortError") return;
        setError((caught as Error).message);
      } finally {
        if (seq === requestSeq.current) setLoading(false);
      }
    }, 200);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, minScore, eligibleOnly, chance, sort, refreshKey]);

  const loadMore = useCallback(async () => {
    if (loadingMore) return;
    setLoadingMore(true);
    try {
      const params = buildParams(
        { query, minScore, eligibleOnly, chance, sort },
        jobs.length,
      );
      const response = await fetch(`/api/jobs?${params}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Failed to load more jobs.");
      const data = (await response.json()) as JobListResult;
      setJobs((prev) => [...prev, ...data.jobs]);
      setMatched(data.matched);
      setHasMore(data.hasMore);
      setError(null);
    } catch (caught) {
      setError((caught as Error).message);
    } finally {
      setLoadingMore(false);
    }
  }, [loadingMore, jobs.length, query, minScore, eligibleOnly, chance, sort]);

  const averageScore = useMemo(() => {
    const scored = jobs.filter((job) => job.score);
    if (scored.length === 0) return null;
    const total = scored.reduce((sum, job) => sum + (job.score?.total ?? 0), 0);
    return Math.round(total / scored.length);
  }, [jobs]);

  const topScore = useMemo(() => {
    if (jobs.length === 0) return null;
    return Math.max(...jobs.map((job) => job.score?.total ?? 0));
  }, [jobs]);

  const activeFilterCount =
    (minScore > 0 ? 1 : 0) +
    (eligibleOnly ? 1 : 0) +
    (chance ? 1 : 0) +
    (sort !== "score" ? 1 : 0);

  const progress: ScrapeProgressInfo | null = status?.progress ?? null;
  const progressPct =
    progress && typeof progress.done === "number" && typeof progress.total === "number" && progress.total > 0
      ? Math.round((progress.done / progress.total) * 100)
      : null;

  const handleFetch = useCallback(
    async (refreshDetails: boolean) => {
      setFetching(true);
      setError(null);
      setMessage(null);
      try {
        const params = new URLSearchParams({ force: "true" });
        if (refreshDetails) params.set("refreshDetails", "true");
        const response = await fetch(`/api/scrape?${params.toString()}`, {
          method: "POST",
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "Scrape failed.");
        if (data.skipped) {
          setMessage(data.reason);
        } else {
          const summary = data.summary;
          const detailBits = [
            `${summary.detailsFetched ?? 0} JDs fetched`,
            `${summary.detailsReused ?? 0} cached`,
            summary.detailsFailed ? `${summary.detailsFailed} failed` : null,
            summary.ocrPages ? `${summary.ocrPages} OCR pages` : null,
          ].filter(Boolean);
          setMessage(
            `Fetched ${summary.jobsFound} jobs — ${summary.jobsNew} new, ${summary.jobsUpdated} updated. ${detailBits.join(", ")}.`,
          );
        }
        setRefreshKey((key) => key + 1);
        await loadStatus();
      } catch (caught) {
        setError((caught as Error).message);
      } finally {
        setFetching(false);
      }
    },
    [loadStatus],
  );

  const isRunning = fetching || Boolean(status?.isRunning);
  const idle = totalJobs === 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <Hero hasResume={hasResume} />

      <SummaryBar
        total={totalJobs}
        matched={matched}
        eligible={eligibleCount}
        topScore={topScore}
        averageScore={averageScore}
        updated={
          status?.lastSuccessAt
            ? dateTimeFormatter.format(new Date(status.lastSuccessAt)).split(",")[0]
            : "—"
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-500">
          Server build — fetch fresh postings and job descriptions on demand.
        </p>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:items-center">
          <button
            type="button"
            onClick={() => handleFetch(false)}
            disabled={isRunning}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isRunning ? (
              <>
                <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-[#170d09]/30 border-t-[#170d09]" />
                Fetching…
              </>
            ) : (
              "Fetch jobs now"
            )}
          </button>
          <button
            type="button"
            onClick={() => handleFetch(true)}
            disabled={isRunning}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/15 px-3 py-2 text-sm text-slate-200 transition hover:bg-white/5 active:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Refresh all JDs
          </button>
        </div>
      </div>

      {isRunning && progress ? (
        <div
          className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-3 text-sm text-indigo-200 sm:p-4 animate-slide-up"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-3">
            <span className="min-w-0">{progress.message}</span>
            {typeof progress.done === "number" && typeof progress.total === "number" ? (
              <span className="shrink-0 tabular-nums">
                {progress.done}/{progress.total}
              </span>
            ) : null}
          </div>
          {progressPct !== null ? (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-indigo-400 transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          ) : null}
        </div>
      ) : null}

      {!hasResume ? (
        <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
          No resume uploaded yet. Scores will appear after you{" "}
          <Link href="/resume" className="underline underline-offset-2">
            upload your resume
          </Link>
          .
        </div>
      ) : null}

      {message ? (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm text-emerald-200">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          {error}
        </div>
      ) : null}
      {status?.lastRun?.status === "error" ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-200">
          Last scheduled fetch failed: {status.lastRun.error}
        </div>
      ) : null}

      <div
        id="openings"
        className="scroll-mt-24 space-y-3 rounded-xl border border-white/10 bg-white/[0.03] p-3"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1 flex items-center">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search role, skill, company…"
              aria-label="Search jobs"
              className="min-w-0 w-full rounded-lg border border-white/10 bg-[#0b1120] pl-10 pr-10 py-2.5 text-slate-200 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(""); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-slate-300 transition"
                aria-label="Clear search"
              >
                <XIcon className="h-5 w-5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((value) => !value)}
            aria-expanded={showFilters}
            className="shrink-0 flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2.5 text-sm text-slate-200 transition hover:bg-white/5 active:bg-white/10 sm:hidden"
          >
            <FilterIcon className="h-4 w-4" />
            <span>Filters</span>
            {activeFilterCount > 0 && (
              <span className="flex min-w-[1.25rem] items-center justify-center rounded-full bg-indigo-500 px-1.5 py-0.5 text-[10px] font-semibold text-[#170d09]">
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        <div
          className={`${
            showFilters ? "grid" : "hidden"
          } grid-cols-1 gap-3 sm:flex sm:flex-wrap sm:items-center`}
        >
          <label className="flex items-center justify-between gap-3 text-sm text-slate-300 sm:justify-start">
            <span className="flex items-center gap-1.5 shrink-0 text-slate-300">
              <SlidersIcon className="h-4 w-4 text-indigo-400" />
              Min score
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={minScore}
              onChange={(event) => setMinScore(Number(event.target.value))}
              className="min-w-0 flex-1 accent-indigo-500 sm:flex-none"
            />
            <span className="w-8 shrink-0 text-right tabular-nums text-slate-400">{minScore}</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(event) => setEligibleOnly(event.target.checked)}
              className="h-4 w-4 accent-indigo-500"
            />
            <span className="flex items-center gap-1.5 text-slate-300">
              <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
              Eligible only
            </span>
          </label>
          <div className="grid grid-cols-2 gap-2 sm:contents">
            <div className="relative">
              <select
                value={chance}
                onChange={(event) => setChance(event.target.value)}
                aria-label="Chance filter"
                className="w-full appearance-none rounded-lg border border-white/10 bg-[#0b1120] pl-10 pr-8 py-2.5 text-slate-200 focus:border-indigo-400/60 focus:outline-none sm:w-auto sm:py-2 sm:text-sm"
              >
                <option value="">Any chance</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <AwardIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-400" aria-hidden="true" />
              <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" aria-hidden="true" />
            </div>
            <div className="relative">
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                aria-label="Sort jobs"
                className="w-full appearance-none rounded-lg border border-white/10 bg-[#0b1120] pl-10 pr-8 py-2.5 text-slate-200 focus:border-indigo-400/60 focus:outline-none sm:w-auto sm:py-2 sm:text-sm"
              >
                <option value="score">Sort: Match score</option>
                <option value="deadline">Sort: Deadline</option>
                <option value="recent">Sort: Recently seen</option>
                <option value="company">Sort: Company</option>
              </select>
              <RefreshCwIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-400" aria-hidden="true" />
              <ChevronDownIcon className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" aria-hidden="true" />
            </div>
          </div>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setMinScore(0);
                setEligibleOnly(false);
                setChance("");
                setSort("score");
              }}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-400 hover:text-indigo-300 transition"
            >
              <XIcon className="h-4 w-4" />
              Clear all filters
            </button>
          )}
      </div>

      {loading ? (
        <p className="text-xs text-slate-500" role="status" aria-live="polite">
          Updating results…
        </p>
      ) : null}

      {jobs.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 text-center sm:p-12 animate-fade-in">
          <div className="mx-auto mb-4 w-32 h-32 text-indigo-500/30" aria-hidden="true">
            <svg viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="64" cy="64" r="58" stroke="currentColor" strokeWidth="2" strokeDasharray="8,12" className="animate-rotate-slow"/>
              <path d="M64 20 L64 40 M64 88 L64 108 M20 64 L40 64 M88 64 L108 64" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity="0.5"/>
              <circle cx="64" cy="64" r="20" fill="currentColor" opacity="0.15"/>
              <circle cx="64" cy="64" r="10" fill="currentColor" opacity="0.3"/>
            </svg>
          </div>
          <h2 className="font-display text-xl text-slate-100 sm:text-2xl">
            {idle ? "No postings fetched yet" : loading ? "Searching…" : "No roles match these filters"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            {idle
              ? "Pull the latest listings from the portal, then add your resume to rank them."
              : loading
                ? "Scoring the current listings against your resume."
                : "Try a lower minimum score or a different chance level to widen the search."}
          </p>
          {idle ? (
            <button
              type="button"
              onClick={() => handleFetch(false)}
              disabled={isRunning}
              className="mt-5 inline-flex min-h-10 w-full items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600 disabled:opacity-60 sm:w-auto"
            >
              Fetch jobs now
            </button>
          ) : null}
        </div>
      ) : (
        <div className="space-y-3 animate-fade-in">
          {jobs.map((job, idx) => (
            <JobCard key={job.id} job={job} className={`animate-fade-in stagger-${Math.min(idx + 1, 6)}`} />
          ))}
        </div>
      )}

      {hasMore ? (
        <div className="flex justify-center animate-fade-in">
          <button
            type="button"
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-indigo-400/30 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:border-indigo-400/60 hover:bg-indigo-500/10 active:bg-indigo-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loadingMore ? "Loading…" : "Load more jobs"}
          </button>
        </div>
      ) : null}
      </div>
    </div>
  );
}
