"use client";

import { useState } from "react";
import { createPostAction } from "@/app/actions";

const MAX_CHARS = 500;

export function Composer() {
  const [text, setText] = useState("");
  const remaining = MAX_CHARS - text.length;

  return (
    <form
      action={createPostAction}
      className="mb-8 rounded-lg border border-neutral-200 bg-white p-4 shadow-sm"
    >
      <textarea
        name="bodyText"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What's on your mind?"
        rows={4}
        maxLength={MAX_CHARS}
        required
        className="w-full resize-none rounded-md border border-neutral-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
      />
      <div className="mt-2 flex items-center justify-between">
        <span className={`text-xs ${remaining < 0 ? "text-red-600" : "text-neutral-400"}`}>
          {remaining} characters left
        </span>
        <div className="flex items-center gap-2">
          <input
            type="datetime-local"
            name="scheduledAt"
            className="rounded-md border border-neutral-300 px-2 py-1.5 text-sm"
          />
          <button
            type="submit"
            name="intent"
            value="draft"
            className="rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            Save draft
          </button>
          <button
            type="submit"
            name="intent"
            value="schedule"
            className="rounded-md bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            Schedule
          </button>
        </div>
      </div>
    </form>
  );
}
