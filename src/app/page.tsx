import Link from "next/link";
import { getServerSession } from "next-auth";
import { getPins, type PinWithRelations } from "@/actions/pins";
import { getCategories } from "@/actions/categories";
import { authOptions } from "@/lib/auth";
import { AuthButtons } from "@/components/auth-buttons";
import { SearchBar } from "@/components/search-bar";
import { CategoryPills } from "@/components/category-pills";
import MasonryLayout from "@/components/MasonryLayout";

type PageProps = {
  searchParams?: Promise<{
    q?: string;
    category?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = (await searchParams) || {};
  const session = await getServerSession(authOptions);
  const [pins, categories] = await Promise.all([
    getPins({ search: params.q, category: params.category }),
    getCategories(),
  ]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-rose-50 text-gray-900">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-xl font-bold tracking-tight text-gray-900 cursor-pointer"
            >
              <h1 className="text-xl font-bold tracking-tight">Berbagi</h1>
            </Link>
            <div className="hidden sm:block">
              <SearchBar />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/create"
              className="rounded-full bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
            >
              Create pin
            </Link>
            {session?.user?.id && (
              <Link
                href="/saved"
                className="rounded-full border px-4 py-2 text-sm font-semibold text-gray-800 hover:bg-gray-50"
              >
                Saved
              </Link>
            )}
            <AuthButtons />
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-6 pb-4 sm:hidden">
          <SearchBar />
        </div>
      </header>

      <main className="mx-auto flex max-w-6xl flex-col gap-8 px-6 py-10">
        <section className="rounded-2xl border bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">Discover pins</h2>
              <p className="text-sm text-gray-600">
                Browse, search, and save. Sign in to save or post your own pins.
              </p>
            </div>
            <CategoryPills categories={categories} />
          </div>
        </section>
        <div className="h-full w-full">
          {pins.length ? (
            <MasonryLayout pins={pins} currentUserId={session?.user?.id} />
          ) : (
            <div className="rounded-2xl border bg-white p-6 text-sm text-gray-600">
              No pins yet. Create one with the button above.
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
