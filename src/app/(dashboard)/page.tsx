import { listPosts } from "@/lib/posts";
import { Composer } from "@/components/Composer";
import { PostRow } from "@/components/PostRow";

// Always live data behind the passphrase gate -- never statically prerendered.
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const posts = await listPosts(["draft", "queued"]);
  const queued = posts.filter((p) => p.status === "queued");
  const drafts = posts.filter((p) => p.status === "draft");

  return (
    <div>
      <Composer />

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">
          Queued ({queued.length})
        </h2>
        {queued.length === 0 ? (
          <p className="text-sm text-neutral-400">Nothing scheduled yet.</p>
        ) : (
          <div className="space-y-2">
            {queued.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-sm font-semibold text-neutral-700">
          Drafts ({drafts.length})
        </h2>
        {drafts.length === 0 ? (
          <p className="text-sm text-neutral-400">No drafts.</p>
        ) : (
          <div className="space-y-2">
            {drafts.map((post) => (
              <PostRow key={post.id} post={post} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
