"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useEffect, useRef, useState, useTransition } from "react";
import { createPin } from "@/actions/pins";
import { createPresignedUpload } from "@/actions/uploads";
import { createCategory } from "@/actions/categories";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

type Category = { slug: string; name: string };

export function CreatePinForm({ categories }: { categories: Category[] }) {
  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [destination, setDestination] = useState("");
  const [categorySlug, setCategorySlug] = useState(categories[0]?.slug ?? "");
  const [categoryInput, setCategoryInput] = useState(categories[0]?.name ?? "");
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.files?.[0];
    if (!next) return;
    if (next.size > 20 * 1024 * 1024) {
      setError("File size exceeds 20MB");
      return;
    }
    if (!["image/png", "image/jpeg", "image/gif"].includes(next.type)) {
      setError("Unsupported file type");
      return;
    }
    setError(null);
    setFile(next);
    setPreview(URL.createObjectURL(next));
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!file) {
      setError("Please upload an image");
      return;
    }
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setError(null);

    startTransition(async () => {
      try {
        // Decide category: use selected or create a new one on publish
        let categoryToUse = categorySlug;
        const inputName = categoryInput.trim();
        const trimmedNew =
          newCategoryName.trim() || (!categorySlug && inputName);

        const match = categories.find(
          (cat) =>
            cat.slug === categorySlug ||
            cat.name.toLowerCase() === inputName.toLowerCase()
        );

        if (match) {
          categoryToUse = match.slug;
        } else if (trimmedNew) {
          const created = await createCategory({ name: trimmedNew });
          categoryToUse = created.slug;
        }

        const presign = await createPresignedUpload({
          fileName: file.name,
          contentType: file.type,
        });
        const uploadRes = await fetch(presign.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!uploadRes.ok) throw new Error("Upload failed");

        await createPin({
          title: title.trim(),
          about: about.trim() || undefined,
          destination: destination.trim() || undefined,
          imageUrl: presign.objectUrl,
          categorySlug: categoryToUse,
        });
        router.push("/");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      }
    });
  };

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  useEffect(() => {
    setCategoryInput(categories[0]?.name ?? "");
    setCategorySlug(categories[0]?.slug ?? "");
  }, [categories]);

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-6 rounded-2xl border bg-white p-6 shadow-sm "
    >
      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={imageInputRef}
        onChange={handleFile}
      />
      <div className="flex flex-row gap-4">
        <div className="space-y-4 w-full">
          <div className="aspect-4/5 w-full overflow-hidden rounded-xl border bg-gray-50">
            {preview ? (
              <div className="relative h-full w-full group">
                <Image
                  src={preview}
                  alt="Preview"
                  width={800}
                  height={1000}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/20 opacity-0 pointer-events-none transition-opacity group-hover:opacity-100 group-hover:pointer-events-auto">
                  <button
                    type="button"
                    className="rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-gray-700 hover:bg-white cursor-pointer"
                    onClick={() => {
                      setFile(null);
                      setPreview(null);
                    }}
                  >
                    Remove
                  </button>
                  <button
                    type="button"
                    className=" rounded-full bg-white/80 px-3 py-1 text-xs font-semibold text-gray-700 cursor-pointer hover:bg-white"
                    onClick={() => {
                      imageInputRef.current?.click();
                    }}
                  >
                    Change Image
                  </button>
                </div>
              </div>
            ) : (
              <div
                className="flex flex-col h-full items-center justify-center text-sm text-gray-500 cursor-pointer"
                onClick={() => {
                  imageInputRef.current?.click();
                }}
              >
                <p>Upload an image</p>
                <p>PNG, JPG, GIF up to 20MB</p>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4 w-full text-gray-700">
          <div>
            <label className="text-xs font-semibold text-gray-700">Title</label>
            <input
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-gray-900 "
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add your title"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700">
              Description
            </label>
            <textarea
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-gray-900"
              rows={3}
              value={about}
              onChange={(e) => setAbout(e.target.value)}
              placeholder="What is your pin about?"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-gray-700">
              Destination link
            </label>
            <input
              className="mt-1 w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-gray-900"
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              placeholder="https://example.com"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-700">
              Category
            </label>
            <Popover
              open={isCategoryOpen}
              onOpenChange={(open) => {
                setIsCategoryOpen(open);
              }}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  className="mt-1 flex w-full items-center justify-between rounded-xl border px-3 py-2 text-sm text-left text-gray-800 outline-none transition hover:border-gray-800 focus:border-gray-900"
                >
                  <span>
                    {categoryInput
                      ? categoryInput
                      : "Select or create a category"}
                  </span>
                  <span className="text-xs text-gray-500">⌄</span>
                </button>
              </PopoverTrigger>
              <PopoverContent className="w-[320px] p-0" align="start">
                <Command>
                  <CommandInput
                    placeholder="Search or create..."
                    value={categoryInput}
                    onValueChange={(val) => {
                      setCategoryInput(val);
                      setCategorySlug("");
                      setNewCategoryName(val);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        setCategorySlug("");
                        setNewCategoryName(categoryInput.trim());
                        setIsCategoryOpen(false);
                      }
                    }}
                  />
                  <CommandList>
                    <CommandEmpty>
                      <button
                        type="button"
                        className="w-full px-3 py-2 text-left text-sm font-semibold text-rose-700 hover:bg-rose-50"
                        onClick={() => {
                          setCategorySlug("");
                          setNewCategoryName(categoryInput.trim());
                          setIsCategoryOpen(false);
                        }}
                      >
                        Create “{categoryInput.trim() || "new"}”
                      </button>
                    </CommandEmpty>
                    <CommandGroup>
                      {categories.map((cat) => (
                        <CommandItem
                          key={cat.slug}
                          value={cat.name}
                          onSelect={() => {
                            setCategorySlug(cat.slug);
                            setCategoryInput(cat.name);
                            setNewCategoryName("");
                            setIsCategoryOpen(false);
                          }}
                        >
                          {cat.name}
                        </CommandItem>
                      ))}
                    </CommandGroup>
                    {!categories.some(
                      (cat) =>
                        cat.name.toLowerCase() === categoryInput.toLowerCase()
                    ) &&
                      categoryInput.trim() && (
                        <CommandGroup>
                          <CommandItem
                            value={`create-${categoryInput}`}
                            onSelect={() => {
                              setCategorySlug("");
                              setNewCategoryName(categoryInput.trim());
                              setIsCategoryOpen(false);
                            }}
                          >
                            Create “{categoryInput.trim()}”
                          </CommandItem>
                        </CommandGroup>
                      )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
            <p className="text-[11px] text-gray-500">
              If the category doesn’t exist, it will be created when you
              publish.
            </p>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>
      </div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => router.push("/")}
          className="w-full rounded-full border px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isPending}
          className="w-full rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black disabled:opacity-70"
        >
          {isPending ? "Publishing..." : "Publish pin"}
        </button>
      </div>
    </form>
  );
}
