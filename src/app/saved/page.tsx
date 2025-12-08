import Link from "next/link";
import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { getSavedPins } from "@/actions/pins";
import { authOptions } from "@/lib/auth";
import MasonryLayout from "@/components/MasonryLayout";
import { AuthButtons } from "@/components/auth-buttons";

export default async function SavedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    redirect("/login");
  }

  const pins = await getSavedPins(session.user.id);

  return (
    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-rose-50 text-gray-900">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm font-semibold text-gray-700 hover:text-black"
            >
              ← Back to feed
            </Link>
            <div>
              <h1 className="text-xl font-bold tracking-tight">Saved pins</h1>
              <p className="text-sm text-gray-500">Pins you’ve saved</p>
            </div>
          </div>
          <AuthButtons />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        {pins.length ? (
          <MasonryLayout pins={pins} currentUserId={session.user.id} />
        ) : (
          <div className="rounded-2xl border bg-white p-6 text-sm text-gray-600">
            You haven’t saved any pins yet.
          </div>
        )}
      </main>
    </div>
  );
}
