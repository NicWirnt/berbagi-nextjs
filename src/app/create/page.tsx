import Link from "next/link";
import { getServerSession } from "next-auth";
import { getCategories } from "@/actions/categories";
import { authOptions } from "@/lib/auth";
import { CreatePinForm } from "@/components/create-pin-form";
import { AuthButtons } from "@/components/auth-buttons";
import { CreateCategory } from "@/components/create-category";

export default async function CreatePage() {
  const session = await getServerSession(authOptions);
  const categories = await getCategories();

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-rose-50">
      <header className="sticky top-0 z-10 border-b bg-white/80 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div>
            <Link
              href="/"
              className="text-sm font-semibold text-gray-700 hover:text-black"
            >
              ← Back to feed
            </Link>
            <h1 className="text-xl font-bold">Create a pin</h1>
          </div>
          <AuthButtons />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-6 py-10">
        {!session?.user && (
          <div className="mb-6 rounded-2xl border bg-white p-6 text-sm text-gray-700 shadow-sm">
            Please sign in with Google to create a pin.
          </div>
        )}
        <div className="flex gap-4 flex-col">
          <div>
            <CreatePinForm categories={categories} />
          </div>
          <div className="space-y-4">
            <CreateCategory />
          </div>
        </div>
      </main>
    </div>
  );
}
