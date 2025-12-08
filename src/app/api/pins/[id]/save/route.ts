import { NextResponse } from 'next/server'
import { and, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { requireSession } from '@/lib/session'

type Params = { params: { id: string } }

export async function POST(_request: Request, { params }: Params) {
  try {
    const session = await requireSession()
    await db
      .insert(schema.saves)
      .values({
        pinId: params.id,
        userId: session.user!.id,
      })
      .onConflictDoNothing()

    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const session = await requireSession()
    await db
      .delete(schema.saves)
      .where(
        and(
          eq(schema.saves.pinId, params.id),
          eq(schema.saves.userId, session.user!.id),
        ),
      )

    return NextResponse.json({ ok: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}
