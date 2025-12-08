"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import Image from "next/image";

export function AuthButtons() {
  const { status, data } = useSession();
  console.log(data);
  if (status === "loading") {
    return (
      <button className="rounded-full border px-4 py-2 text-sm text-gray-500">
        Loading...
      </button>
    );
  }

  if (status === "authenticated") {
    return (
      <button
        onClick={() => signOut()}
        className="rounded-full border px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 hover:text-black cursor-pointer "
      >
        {data.user?.image && (
          <Image
            src={data.user?.image}
            alt="User avatar"
            width={24}
            height={24}
            className="inline-block h-6 w-6 rounded-full mr-2 object-cover"
          />
        )}
        Sign out
      </button>
    );
  }

  return (
    <button
      onClick={() => signIn("google")}
      className="rounded-full bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black"
    >
      Sign in with Google
    </button>
  );
}
