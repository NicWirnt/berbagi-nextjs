import { NextResponse } from 'next/server'
import { and, desc, eq, ilike, or } from 'drizzle-orm'
import { db, schema } from '@/db'
import { createPinSchema } from '@/lib/validators'
import { requireSession } from '@/lib/session'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const category = searchParams.get('category')
  const search = searchParams.get('q')

  const pins = await db.query.pins.findMany({
    where: (fields) => {
      const filters = []
      if (category) {
        filters.push(eq(fields.categorySlug, category))
      }
      if (search) {
        filters.push(
          or(
            ilike(fields.title, `%${search}%`),
            ilike(fields.about, `%${search}%`),
            ilike(fields.destination, `%${search}%`),
          ),
        )
      }
      if (!filters.length) return undefined
      if (filters.length === 1) return filters[0]
      return and(...filters)
    },
    orderBy: desc(schema.pins.createdAt),
    with: {
      user: {
        columns: {
          id: true,
          name: true,
          image: true,
        },
      },
      category: true,
      saves: true,
    },
  })

  return NextResponse.json(pins)
}

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    const body = await request.json()
    const input = createPinSchema.parse(body)

    const [pin] = await db
      .insert(schema.pins)
      .values({
        title: input.title,
        about: input.about,
        destination: input.destination,
        imageUrl: input.imageUrl,
        categorySlug: input.categorySlug,
        userId: session.user!.id,
      })
      .returning()

    return NextResponse.json(pin, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}
