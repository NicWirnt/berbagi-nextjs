"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useTransition } from "react";
import { savePin, unsavePin } from "@/actions/pins";
import { PinCardProps } from "@/types/pin";

export function PinCard({
  pin,
  currentUserId,
}: {
  pin: PinCardProps;
  currentUserId?: string;
}) {
  const [isPending, startTransition] = useTransition();

  const saved = useMemo(
    () => !!pin.saves.find((save) => save.userId === currentUserId),
    [pin.saves, currentUserId]
  );

  const handleSaveToggle = () => {
    if (!currentUserId) return;
    startTransition(async () => {
      if (saved) {
        await unsavePin(pin.id);
      } else {
        await savePin(pin.id);
      }
    });
  };

  return (
    <article className="group relative overflow-hidden rounded-3xl bg-white/90 shadow-sm ring-1 ring-gray-200/70 transition hover:-translate-y-1 hover:shadow-md">
      <div className="relative block aspect-[3/4] overflow-hidden">
        <Image
          src={pin.imageUrl}
          alt={pin.title}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(min-width: 1280px) 320px, (min-width: 768px) 45vw, 90vw"
          priority={false}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/20 via-transparent to-black/25 opacity-0 transition duration-300 group-hover:opacity-100" />
        <div className="absolute left-0 right-0 top-0 flex items-start justify-between px-3 py-3 opacity-0 transition duration-200 group-hover:opacity-100">
          <span className="rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold text-white">
            {pin.saves.length} saved
          </span>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              handleSaveToggle();
            }}
            disabled={isPending || !currentUserId}
            className={`pointer-events-auto rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm transition ${
              saved
                ? "bg-emerald-600 hover:bg-emerald-700"
                : "bg-rose-600 hover:bg-rose-700"
            } ${isPending ? "opacity-70" : ""}`}
          >
            {currentUserId ? (saved ? "Saved" : "Save") : "Sign in"}
          </button>
        </div>
        {pin.destination && (
          <div className="pointer-events-none absolute bottom-0 left-0 right-0 flex items-center justify-between bg-gradient-to-t from-black/55 via-black/20 to-transparent px-3 py-2 text-[12px] text-white opacity-0 transition duration-200 group-hover:opacity-100">
            <span className="truncate">
              {pin.destination.length > 36
                ? `${pin.destination.slice(0, 36)}...`
                : pin.destination}
            </span>
            <Link
              href={pin.destination}
              target="_blank"
              rel="noreferrer"
              className="pointer-events-auto rounded-full border border-white/50 px-2 py-1 text-[11px] font-semibold hover:bg-white/15"
            >
              Visit
            </Link>
          </div>
        )}
        <Link
          href={`/pin/${pin.id}`}
          className="absolute inset-0"
          aria-label={pin.title}
        />
      </div>

      <div className="flex flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link
              href={`/pin/${pin.id}`}
              className="text-sm font-semibold text-gray-900 hover:underline"
            >
              {pin.title}
            </Link>
            {pin.about && (
              <p className="mt-1 line-clamp-2 text-xs text-gray-600">
                {pin.about}
              </p>
            )}
          </div>
          <span className="rounded-full bg-gray-100 px-2 py-1 text-[11px] font-medium text-gray-700">
            {pin.category?.name ?? pin.category?.slug ?? "Uncategorized"}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-rose-100 to-orange-100">
              {pin.user?.image && (
                <Image
                  src={pin.user.image}
                  alt={pin.user.name ?? "User"}
                  width={36}
                  height={36}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="leading-tight">
              <p className="text-xs font-semibold text-gray-900">
                {pin.user?.name ?? "Unknown"}
              </p>
            </div>
          </div>
          <Link
            href={`/pin/${pin.id}`}
            className="rounded-full border border-gray-200 px-3 py-1 text-[11px] font-semibold text-gray-800 transition hover:bg-gray-50"
          >
            Open
          </Link>
        </div>
      </div>
    </article>
  );
}
