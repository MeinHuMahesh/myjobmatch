"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { querySnapshotJobs, snapshotGeneratedAt } from "@/lib/snapshot";
import { Hero } from "./Hero";
import { JobCard } from "./JobCard";
import { useResume } from "./ResumeProvider";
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

const PAGE_SIZE = 20;
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "UTC",
});

export function DashboardStatic() {
  const { profile, ready, scores } = useResume();
  const [query, setQuery] = useState("");
  const [minScore, setMinScore] = useState(0);
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [chance, setChance] = useState("");
  const [sort, setSort] = useState("score");
  const [showFilters, setShowFilters] = useState(false);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const filters = useMemo(
    () => ({ query, minScore, eligibleOnly, chance, sort }),
    [query, minScore, eligibleOnly, chance, sort],
  );

  const result = useMemo(
    () =>
      querySnapshotJobs(
        {
          q: filters.query,
          minScore: filters.minScore,
          eligible: filters.eligibleOnly,
          chance: filters.chance,
          sort: filters.sort,
          limit: 1000,
        },
        scores,
      ),
    [filters, scores],
  );

  const shownJobs = result.jobs.slice(0, visible);
  const hasMore = visible < result.jobs.length;

  const averageScore = useMemo(() => {
    const scored = shownJobs.filter((job) => job.score);
    if (scored.length === 0) return null;
    return Math.round(
      scored.reduce((sum, job) => sum + (job.score?.total ?? 0), 0) / scored.length,
    );
  }, [shownJobs]);

  const topScore = shownJobs.length
    ? Math.max(...shownJobs.map((job) => job.score?.total ?? 0))
    : null;

  const activeFilterCount =
    (minScore > 0 ? 1 : 0) +
    (eligibleOnly ? 1 : 0) +
    (chance ? 1 : 0) +
    (sort !== "score" ? 1 : 0);

  const resetVisible = () => setVisible(PAGE_SIZE);
  const clearFilters = () => {
    setQuery("");
    setMinScore(0);
    setEligibleOnly(false);
    setChance("");
    setSort("score");
    resetVisible();
  };
  const hasResume = Boolean(ready && profile);

  return (
    <div className="space-y-5 sm:space-y-6">
      <Hero hasResume={hasResume} />

      <SummaryBar
        total={result.totalJobs}
        matched={result.matched}
        eligible={result.eligibleCount}
        topScore={topScore}
        averageScore={averageScore}
        updated={dateFormatter.format(new Date(snapshotGeneratedAt)).split(",")[0]}
      />

      <p className="text-xs text-slate-500">
        Snapshot generated {dateFormatter.format(new Date(snapshotGeneratedAt))} UTC. Scoring and
        your resume stay on this device.
      </p>

      {!hasResume ? (
        <div className="flex flex-col gap-3 rounded-xl border border-indigo-400/25 bg-indigo-500/[0.08] p-4 text-sm text-indigo-200 sm:flex-row sm:items-center sm:justify-between">
          <span>
            Add your resume to see match, eligibility, and chance on every posting.
          </span>
          <Link
            href="/resume"
            prefetch={false}
            className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600"
          >
            Add resume
          </Link>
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
              onChange={(event) => {
                setQuery(event.target.value);
                resetVisible();
              }}
              placeholder="Search role, skill, company…"
              aria-label="Search jobs"
              className="min-w-0 w-full rounded-lg border border-white/10 bg-[#0b1120] pl-10 pr-10 py-2.5 text-slate-200 placeholder:text-slate-500 focus:border-indigo-400/60 focus:outline-none sm:text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => { setQuery(""); resetVisible(); }}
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
              onChange={(event) => {
                setMinScore(Number(event.target.value));
                resetVisible();
              }}
              className="min-w-0 flex-1 accent-indigo-500 sm:flex-none"
            />
            <span className="w-8 shrink-0 text-right tabular-nums text-slate-400">{minScore}</span>
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={eligibleOnly}
              onChange={(event) => {
                setEligibleOnly(event.target.checked);
                resetVisible();
              }}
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
                onChange={(event) => {
                  setChance(event.target.value);
                  resetVisible();
                }}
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
                onChange={(event) => {
                  setSort(event.target.value);
                  resetVisible();
                }}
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
              onClick={clearFilters}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-slate-400 hover:text-indigo-300 transition"
            >
              <XIcon className="h-4 w-4" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {shownJobs.length === 0 ? (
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
            {result.totalJobs === 0
              ? "No postings in this snapshot"
              : "No roles match these filters"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">
            {result.totalJobs === 0
              ? "The daily refresh has not captured any listings yet. Check back after the next update."
              : "Try a lower minimum score or a different chance level to widen the search."}
          </p>
          <div className="mt-5 flex flex-col justify-center gap-2 sm:flex-row">
            {result.totalJobs > 0 ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex min-h-10 items-center justify-center rounded-lg bg-indigo-500 px-4 py-2 text-sm font-semibold text-[#170d09] transition hover:bg-indigo-400 active:bg-indigo-600"
              >
                Clear filters
              </button>
            ) : null}
            {!hasResume ? (
              <Link
                href="/resume"
                prefetch={false}
                className="inline-flex min-h-10 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/5 active:bg-white/10"
              >
                Add your resume
              </Link>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="space-y-3 animate-fade-in">
          {shownJobs.map((job, idx) => (
            <JobCard key={job.id} job={job} className={`animate-fade-in stagger-${Math.min(idx + 1, 6)}`} />
          ))}
        </div>
      )}

      {hasMore ? (
        <div className="flex justify-center animate-fade-in">
          <button
            type="button"
            onClick={() => setVisible((count) => count + PAGE_SIZE)}
            className="inline-flex min-h-10 items-center justify-center rounded-lg border border-indigo-400/30 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:border-indigo-400/60 hover:bg-indigo-500/10 active:bg-indigo-500/15"
          >
            Load more jobs
          </button>
        </div>
      ) : null}
    </div>
  );
}
