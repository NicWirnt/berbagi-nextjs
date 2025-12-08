'use client'

import { useEffect, useState, useTransition } from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

export function SearchBar() {
  const searchParams = useSearchParams()
  const [term, setTerm] = useState(searchParams.get('q') ?? '')
  const router = useRouter()
  const pathname = usePathname()
  const [isPending, startTransition] = useTransition()

  useEffect(() => {
    setTerm(searchParams.get('q') ?? '')
  }, [searchParams])

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    startTransition(() => {
      const params = new URLSearchParams(searchParams.toString())
      if (term.trim()) {
        params.set('q', term.trim())
      } else {
        params.delete('q')
      }
      router.push(`${pathname}?${params.toString()}`)
    })
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full items-center gap-2 rounded-full border bg-white px-4 py-2 shadow-sm">
      <input
        className="w-full bg-transparent text-sm outline-none"
        placeholder="Search pins, categories, or descriptions..."
        value={term}
        onChange={(e) => setTerm(e.target.value)}
      />
      <button
        type="submit"
        disabled={isPending}
        className="rounded-full bg-gray-900 px-3 py-1 text-xs font-semibold text-white hover:bg-black disabled:opacity-60"
      >
        Search
      </button>
    </form>
  )
}
