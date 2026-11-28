import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DSA Plan Tracker — Sprint & Daily Prep",
  description:
    "Personalized sprint-wise and day-wise DSA preparation planner modeled on TakeUForward Planly with codebase-saved progress and time tracking.",
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var stored = localStorage.getItem("dsa_tracker_theme");
    if (stored === "dark") {
      document.documentElement.classList.add("dark");
    } else if (stored === "light") {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@600;700;800&display=swap"
        />
      </head>
      <body className="min-h-screen bg-white text-slate-900 antialiased dark:bg-[#11141A] dark:text-slate-100">
        {children}
      </body>
    </html>
  );
}
