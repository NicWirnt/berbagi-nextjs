import { NextResponse } from 'next/server'
import { desc, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { requireSession } from '@/lib/session'

type Params = { params: { id: string } }

export async function GET(_request: Request, { params }: Params) {
  const pin = await db.query.pins.findFirst({
    where: (fields, { eq }) => eq(fields.id, params.id),
    with: {
      user: {
        columns: {
          id: true,
          name: true,
          image: true,
        },
      },
      category: true,
      saves: {
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      },
      comments: {
        orderBy: desc(schema.comments.createdAt),
        with: {
          user: {
            columns: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      },
    },
  })

  if (!pin) {
    return NextResponse.json({ message: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(pin)
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession()
    const pin = await db.query.pins.findFirst({
      where: (fields, { eq }) => eq(fields.id, params.id),
      columns: { id: true, userId: true },
    })

    if (!pin) return NextResponse.json({ message: 'Not found' }, { status: 404 })
    if (pin.userId !== session.user?.id) {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 })
    }

    await db.delete(schema.pins).where(eq(schema.pins.id, params.id))
    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}
