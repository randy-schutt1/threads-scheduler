import Link from "next/link";

const APP_ENV = process.env.APP_ENV ?? "local";

const ENV_BADGE: Record<string, string> = {
  local: "bg-neutral-500",
  dev: "bg-blue-600",
  prod: "bg-red-600",
};

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold">threads-scheduler</span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ${
                ENV_BADGE[APP_ENV] ?? ENV_BADGE.local
              }`}
            >
              {APP_ENV}
            </span>
          </div>
          <nav className="flex items-center gap-4 text-sm text-neutral-600">
            <Link href="/" className="hover:text-neutral-900">
              Compose
            </Link>
            <Link href="/history" className="hover:text-neutral-900">
              History
            </Link>
            <Link href="/settings" className="hover:text-neutral-900">
              Settings
            </Link>
            <form action="/api/auth/logout" method="POST">
              <button type="submit" className="hover:text-neutral-900">
                Log out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
