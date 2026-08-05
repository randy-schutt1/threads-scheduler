export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const params = await searchParams;
  const next = params.next ?? "/";
  const hasError = params.error === "1";

  return (
    <div className="flex min-h-screen items-center justify-center bg-neutral-50 px-4">
      <form
        action="/api/auth/login"
        method="POST"
        className="w-full max-w-sm rounded-lg border border-neutral-200 bg-white p-8 shadow-sm"
      >
        <h1 className="mb-1 text-xl font-semibold text-neutral-900">threads-scheduler</h1>
        <p className="mb-6 text-sm text-neutral-500">Enter the passphrase to continue.</p>

        <input type="hidden" name="next" value={next} />

        <label htmlFor="passphrase" className="mb-1 block text-sm font-medium text-neutral-700">
          Passphrase
        </label>
        <input
          id="passphrase"
          name="passphrase"
          type="password"
          autoFocus
          required
          className="mb-4 w-full rounded-md border border-neutral-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />

        {hasError && (
          <p className="mb-4 text-sm text-red-600">Incorrect passphrase. Try again.</p>
        )}

        <button
          type="submit"
          className="w-full rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          Continue
        </button>
      </form>
    </div>
  );
}
