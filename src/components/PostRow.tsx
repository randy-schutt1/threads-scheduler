"use client";

import { useState } from "react";
import { updatePostAction, deletePostAction } from "@/app/actions";
import type { ScheduledPost } from "@/lib/posts";

function formatLocalDateTime(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
}

export function PostRow({ post }: { post: ScheduledPost }) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <form
        action={async (formData) => {
          await updatePostAction(formData);
          setEditing(false);
        }}
        className="rounded-md border border-neutral-200 bg-white p-3"
      >
        <input type="hidden" name="id" value={post.id} />
        <textarea
          name="bodyText"
          defaultValue={post.body_text}
          rows={3}
          maxLength={500}
          required
          className="mb-2 w-full resize-none rounded-md border border-neutral-300 p-2 text-sm"
        />
        <div className="flex items-center justify-between">
          <input
            type="datetime-local"
            name="scheduledAt"
            defaultValue={formatLocalDateTime(post.scheduled_at)}
            className="rounded-md border border-neutral-300 px-2 py-1 text-sm"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              name="intent"
              value="draft"
              className="rounded-md border border-neutral-300 px-3 py-1 text-sm hover:bg-neutral-50"
            >
              Save as draft
            </button>
            <button
              type="submit"
              name="intent"
              value="schedule"
              className="rounded-md bg-blue-600 px-3 py-1 text-sm text-white hover:bg-blue-700"
            >
              Schedule
            </button>
          </div>
        </div>
      </form>
    );
  }

  return (
    <div className="flex items-start justify-between gap-4 rounded-md border border-neutral-200 bg-white p-3">
      <div className="min-w-0 flex-1">
        <p className="whitespace-pre-wrap text-sm text-neutral-900">{post.body_text}</p>
        <p className="mt-1 text-xs text-neutral-400">
          {post.status === "queued" && post.scheduled_at
            ? `Scheduled for ${new Date(post.scheduled_at).toLocaleString()}`
            : "Draft"}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <button
          onClick={() => setEditing(true)}
          className="rounded-md border border-neutral-300 px-2 py-1 text-xs hover:bg-neutral-50"
        >
          Edit
        </button>
        <form action={deletePostAction}>
          <input type="hidden" name="id" value={post.id} />
          <button
            type="submit"
            className="rounded-md border border-neutral-300 px-2 py-1 text-xs text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </form>
      </div>
    </div>
  );
}
