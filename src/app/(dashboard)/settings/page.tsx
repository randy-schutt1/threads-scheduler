import { getThreadsAccount } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ connected?: string }>;
}) {
  const params = await searchParams;
  const account = await getThreadsAccount();

  const health = await fetch(
    `${process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:" + (process.env.PORT ?? "3032")}/api/health`,
    { cache: "no-store" }
  )
    .then((r) => r.json())
    .catch(() => null);

  return (
    <div className="space-y-6">
      <h1 className="text-lg font-semibold text-neutral-900">Settings</h1>

      {params.connected === "1" && (
        <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-700">
          Threads account connected successfully.
        </p>
      )}
      {params.connected === "0" && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">
          Connecting the Threads account failed. Check server logs / error_logs table.
        </p>
      )}

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">Threads account</h2>
        {account ? (
          <div className="text-sm text-neutral-600">
            <p>
              Connected: <span className="font-medium text-neutral-900">{account.threads_user_id}</span>
            </p>
            <p>
              Token expires: {new Date(account.token_expires_at).toLocaleString()}
            </p>
          </div>
        ) : (
          <div>
            <p className="mb-3 text-sm text-neutral-500">No Threads account connected yet.</p>
            <a
              href="/api/threads/authorize"
              className="inline-block rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
            >
              Connect Threads account
            </a>
          </div>
        )}
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">App</h2>
        <dl className="space-y-1 text-sm text-neutral-600">
          <div className="flex justify-between">
            <dt>Environment</dt>
            <dd className="font-medium text-neutral-900">{health?.environment ?? "unknown"}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Database</dt>
            <dd
              className={
                health?.database === "connected" ? "font-medium text-emerald-600" : "font-medium text-red-600"
              }
            >
              {health?.database ?? "unknown"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt>Version</dt>
            <dd className="font-medium text-neutral-900">{health?.version ?? "unknown"}</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-lg border border-neutral-200 bg-white p-4 text-sm text-neutral-500">
        <h2 className="mb-2 text-sm font-semibold text-neutral-700">Data classification</h2>
        <p>Personal. This app holds a live Threads publish token — don&apos;t share screenshots of this page.</p>
      </section>
    </div>
  );
}
