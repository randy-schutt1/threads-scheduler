import { listPosts } from "@/lib/posts";

export const dynamic = "force-dynamic";

export default async function HistoryPage() {
  const posts = await listPosts(["published", "failed"]);

  return (
    <div>
      <h1 className="mb-4 text-lg font-semibold text-neutral-900">History</h1>
      {posts.length === 0 ? (
        <p className="text-sm text-neutral-400">Nothing published yet.</p>
      ) : (
        <div className="space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="rounded-md border border-neutral-200 bg-white p-3"
            >
              <div className="mb-1 flex items-center justify-between">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white ${
                    post.status === "published" ? "bg-emerald-600" : "bg-red-600"
                  }`}
                >
                  {post.status}
                </span>
                <span className="text-xs text-neutral-400">
                  {post.published_at
                    ? new Date(post.published_at).toLocaleString()
                    : new Date(post.updated_at).toLocaleString()}
                </span>
              </div>
              <p className="whitespace-pre-wrap text-sm text-neutral-900">{post.body_text}</p>
              {post.status === "failed" && post.error_message && (
                <p className="mt-2 text-xs text-red-600">{post.error_message}</p>
              )}
              {post.status === "published" && post.threads_post_id && (
                <p className="mt-2 text-xs text-neutral-400">
                  Threads post ID: {post.threads_post_id}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
