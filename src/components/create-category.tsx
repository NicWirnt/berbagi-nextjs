"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCategory } from "@/actions/categories";

export function CreateCategory() {
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError("Name is required");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        await createCategory({
          name: name.trim(),
          imageUrl: imageUrl.trim() || undefined,
        });
        setName("");
        setImageUrl("");
        router.refresh();
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Unable to create category"
        );
      }
    });
  };

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-3 rounded-xl border bg-white p-4 shadow-sm"
    >
      <div className="flex items-center justify-between text-gray-700">
        <div>
          <p className="text-sm font-semibold text-gray-900">Add a category</p>
          <p className="text-xs text-gray-500">
            Create categories before posting pins.
          </p>
        </div>
        <button
          type="submit"
          disabled={isPending}
          className="rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
        >
          {isPending ? "Creating..." : "Create"}
        </button>
      </div>
      <div>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-gray-900 text-gray-700"
          placeholder="Category name (e.g., photography)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      <div>
        <input
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:border-gray-900 text-gray-700"
          placeholder="Image URL (optional)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
    </form>
  );
}
