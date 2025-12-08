'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'

type Category = { slug: string; name: string; imageUrl: string | null }

export function CategoryPills({ categories }: { categories: Category[] }) {
  const searchParams = useSearchParams()
  const pathname = usePathname()
  const active = searchParams.get('category')

  const makeHref = (slug?: string) => {
    const params = new URLSearchParams(searchParams.toString())
    if (slug) {
      params.set('category', slug)
    } else {
      params.delete('category')
    }
    return `${pathname}?${params.toString()}`
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Link
        href={makeHref(undefined)}
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          !active ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
        }`}
      >
        All
      </Link>
      {categories.map((cat) => (
        <Link
          key={cat.slug}
          href={makeHref(cat.slug)}
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            active === cat.slug ? 'bg-rose-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {cat.name}
        </Link>
      ))}
    </div>
  )
}
