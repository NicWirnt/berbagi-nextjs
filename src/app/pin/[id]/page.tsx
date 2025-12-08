import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { getPinDetail } from "@/actions/pins";
import { authOptions } from "@/lib/auth";
import { AuthButtons } from "@/components/auth-buttons";
import { CommentForm } from "@/components/comment-form";
import { SaveButton } from "@/components/save-button";

export default async function PinDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = await params;
  const session = await getServerSession(authOptions);
  const pin = await getPinDetail(id);
  if (!pin) return notFound();

  const isSaved = !!pin.saves.find((s) => s.userId === session?.user?.id);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-rose-50">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-700 hover:text-black"
            >
              ← Back
            </Link>
            <span className="text-xs uppercase text-gray-500">Pin detail</span>
          </div>
          <AuthButtons />
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-col gap-8 px-6 py-10">
        <div className="grid gap-6 rounded-3xl border bg-white p-6 shadow-sm lg:grid-cols-[1.2fr,1fr]">
          <div className="relative overflow-hidden rounded-2xl border bg-gray-50">
            <Image
              src={pin.imageUrl}
              alt={pin.title}
              width={1200}
              height={1400}
              className="h-full w-full object-cover"
              priority
            />
          </div>
          <div className="flex flex-col gap-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-wide text-gray-500">
                  {pin.category?.name ?? pin.categorySlug}
                </p>
                <h1 className="text-2xl font-bold text-gray-900">
                  {pin.title}
                </h1>
                {pin.about && (
                  <p className="mt-2 text-sm text-gray-700">{pin.about}</p>
                )}
                {pin.destination && (
                  <a
                    href={pin.destination}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex text-sm font-semibold text-rose-600 hover:underline"
                  >
                    Visit link
                  </a>
                )}
              </div>
              <SaveButton
                pinId={pin.id}
                saved={isSaved}
                disabled={!session?.user}
              />
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-gray-50 px-3 py-3">
              <div className="h-10 w-10 overflow-hidden rounded-full bg-gradient-to-br from-rose-100 to-orange-100">
                {pin.user?.image && (
                  <Image
                    src={pin.user.image}
                    alt={pin.user.name ?? "User"}
                    width={40}
                    height={40}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">
                  {pin.user?.name ?? "Unknown"}
                </p>
                <p className="text-xs text-gray-500">Original poster</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-900">
                  Comments
                </h2>
                <span className="rounded-full bg-gray-100 px-2 py-1 text-xs font-semibold text-gray-700">
                  {pin.comments.length} comments
                </span>
              </div>
              <div className="space-y-3">
                {pin.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="flex items-start gap-3 rounded-xl border bg-gray-50 px-3 py-3"
                  >
                    <div className="h-9 w-9 overflow-hidden rounded-full bg-gradient-to-br from-rose-100 to-orange-100">
                      {comment.user?.image && (
                        <Image
                          src={comment.user.image}
                          alt={comment.user.name ?? "User"}
                          width={36}
                          height={36}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-gray-900">
                        {comment.user?.name ?? "User"}
                      </p>
                      <p className="text-sm text-gray-700">{comment.body}</p>
                    </div>
                  </div>
                ))}
                {!pin.comments.length && (
                  <p className="rounded-xl border bg-white px-3 py-3 text-sm text-gray-600">
                    No comments yet. Start the conversation below.
                  </p>
                )}
              </div>
              {session?.user ? (
                <CommentForm pinId={pin.id} />
              ) : (
                <p className="text-sm text-gray-600">
                  Sign in to add a comment.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
