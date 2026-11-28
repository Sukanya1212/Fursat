"use client";

import {
  CheckCircle2,
  Loader2,
  LogOut,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import { PlanConfig } from "@/lib/types";
import { ThemeToggle } from "./ThemeToggle";

interface TopBarProps {
  user: { email: string; name: string };
  planConfig: PlanConfig | null;
  showConfig: boolean;
  onToggleConfig: () => void;
  onRebalance: () => void;
  rebalancing: boolean;
  saveStatus: "idle" | "saving" | "saved" | "error";
  onSignOut: () => void;
}

export function TopBar({
  user,
  planConfig,
  showConfig,
  onToggleConfig,
  onRebalance,
  rebalancing,
  saveStatus,
  onSignOut,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-[#272E3C] dark:bg-[#11141A]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div className="grid shrink-0 grid-cols-2 gap-0.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#007A8C] dark:bg-[#22D3EE]" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1D5CE0] dark:bg-[#60A5FA]" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#EF4444]" />
            <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0A8754] dark:bg-[#34D399]" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span className="font-heading truncate text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                DSA Plan Tracker
              </span>
              {planConfig && (
                <span
                  className="hidden rounded-md px-2 py-0.5 text-xs font-semibold sm:inline-block"
                  style={{
                    backgroundColor: "var(--pastel-blue-bg)",
                    color: "var(--pastel-blue-ink)",
                  }}
                >
                  {planConfig.currentLevel} · {planConfig.dailyHours}h/day
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Persistence Indicator */}
          <div className="hidden items-center gap-1.5 text-xs font-medium md:flex">
            {saveStatus === "saving" && (
              <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </span>
            )}
            {saveStatus === "saved" && (
              <span
                className="flex items-center gap-1 rounded-md px-2 py-0.5"
                style={{
                  backgroundColor: "var(--pastel-mint-bg)",
                  color: "var(--pastel-mint-ink)",
                }}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                Saved to codebase
              </span>
            )}
            {saveStatus === "error" && (
              <span
                className="rounded-md px-2 py-0.5"
                style={{
                  backgroundColor: "var(--pastel-pink-bg)",
                  color: "var(--pastel-pink-ink)",
                }}
              >
                Save failed
              </span>
            )}
          </div>

          {planConfig && (
            <>
              <button
                type="button"
                onClick={onRebalance}
                disabled={rebalancing}
                title="Reschedule remaining uncompleted problems starting from today"
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:hover:bg-[#1D222C]"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${rebalancing ? "animate-spin" : ""}`}
                />
                <span className="hidden sm:inline">Catch Up</span>
              </button>

              <button
                type="button"
                onClick={onToggleConfig}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors duration-150 ${
                  showConfig
                    ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:hover:bg-[#1D222C]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
                <span>{showConfig ? "Close Setup" : "Configure Plan"}</span>
              </button>
            </>
          )}

          <ThemeToggle />

          <div className="hidden h-5 w-px bg-slate-200 lg:block dark:bg-[#272E3C]" />

          <span
            className="hidden max-w-[180px] truncate text-xs font-medium text-slate-500 lg:inline dark:text-slate-400"
            title={user.email}
          >
            {user.email}
          </span>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors duration-150 hover:border-slate-300 hover:bg-slate-50 dark:border-[#272E3C] dark:bg-[#171B23] dark:text-slate-200 dark:hover:border-slate-600 dark:hover:bg-[#1D222C]"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
