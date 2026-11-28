import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import { LoginForm } from "@/components/LoginForm";
import { ThemeToggle } from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const user = await getAuthenticatedUser();
  if (user) {
    redirect("/");
  }

  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-[#11141A]">
      {/* Crisp Minimal Header */}
      <header className="border-b border-slate-200 bg-white dark:border-[#272E3C] dark:bg-[#11141A]">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <div className="flex items-center gap-2.5">
            <div className="grid grid-cols-2 gap-0.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#007A8C] dark:bg-[#22D3EE]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#1D5CE0] dark:bg-[#60A5FA]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#EF4444]" />
              <span className="h-2.5 w-2.5 rounded-[3px] bg-[#0A8754] dark:bg-[#34D399]" />
            </div>
            <span className="font-heading text-lg font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
              DSA Plan Tracker
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-block dark:bg-[#1D222C] dark:text-slate-300">
              Personal Study Workspace
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 items-center px-6 py-12">
        <div className="grid w-full grid-cols-1 items-center gap-12 lg:grid-cols-12">
          {/* Left: Structured Coolors-style Feature Cards */}
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-2.5">
              <p
                className="text-xs font-semibold uppercase tracking-wider"
                style={{ color: "var(--pastel-blue-ink)" }}
              >
                TUF Planly-Style Roadmap
              </p>
              <h1 className="font-heading text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
                Structured DSA preparation, paced to your schedule.
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
                Choose your current level and daily study hours to generate a
                complete sprint-wise and day-wise sheet. Track completion,
                compare estimated vs. actual time taken, and persist everything
                directly inside your codebase.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div
                className="rounded-xl p-5"
                style={{ backgroundColor: "var(--pastel-cyan-bg)" }}
              >
                <h2
                  className="font-heading text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--pastel-cyan-ink)" }}
                >
                  Level &amp; Time Planner
                </h2>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--pastel-cyan-muted)" }}
                >
                  Tailors the Striver-inspired curriculum for Beginner,
                  Intermediate, or Advanced tracks based on your hours per day.
                </p>
              </div>

              <div
                className="rounded-xl p-5"
                style={{ backgroundColor: "var(--pastel-blue-bg)" }}
              >
                <h2
                  className="font-heading text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--pastel-blue-ink)" }}
                >
                  Sprint &amp; Day Sheets
                </h2>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--pastel-blue-muted)" }}
                >
                  Breaks 180+ curated problems into balanced daily study buckets
                  and weekly sprints with one-click catch-up rescheduling.
                </p>
              </div>

              <div
                className="rounded-xl p-5"
                style={{ backgroundColor: "var(--pastel-peach-bg)" }}
              >
                <h2
                  className="font-heading text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--pastel-peach-ink)" }}
                >
                  Est. vs. Actual Time
                </h2>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--pastel-peach-muted)" }}
                >
                  Every question shows its estimated solve time alongside a
                  built-in stopwatch timer and manual minutes log.
                </p>
              </div>

              <div
                className="rounded-xl p-5"
                style={{ backgroundColor: "var(--pastel-mint-bg)" }}
              >
                <h2
                  className="font-heading text-lg font-extrabold tracking-tight"
                  style={{ color: "var(--pastel-mint-ink)" }}
                >
                  Codebase Persistence
                </h2>
                <p
                  className="mt-1.5 text-sm leading-relaxed"
                  style={{ color: "var(--pastel-mint-muted)" }}
                >
                  All plans, checkboxes, notes, and timings are atomically saved
                  to <code className="font-mono text-xs">data/tracker-db.json</code>.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Clean Single-User Login Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 dark:border-[#272E3C] dark:bg-[#171B23]">
              <div className="mb-6">
                <h2 className="font-heading text-2xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                  Sign in
                </h2>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Access your saved DSA sprints and daily progress sheet.
                </p>
              </div>

              <LoginForm />

              <div className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500 dark:border-[#272E3C] dark:text-slate-400">
                Single-user authenticated workspace. Changes sync automatically
                to the local project database.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
