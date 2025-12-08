"use client";

import { useState, useTransition } from "react";
import { addComment } from "@/actions/pins";

export function CommentForm({ pinId }: { pinId: string }) {
  const [body, setBody] = useState("");
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setError(null);
    startTransition(async () => {
      try {
        await addComment(pinId, body.trim());
        setBody("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to post comment");
      }
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-2 rounded-xl border bg-white p-3 shadow-sm"
    >
      <textarea
        className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-gray-900"
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Add a comment"
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-gray-900 px-4 py-2 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
        >
          {isPending ? "Posting..." : "Post comment"}
        </button>
      </div>
    </form>
  );
}
