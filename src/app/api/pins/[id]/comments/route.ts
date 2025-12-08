import { NextResponse } from 'next/server'
import { db, schema } from '@/db'
import { requireSession } from '@/lib/session'
import { commentSchema } from '@/lib/validators'

type Params = { params: { id: string } }

export async function POST(request: Request, { params }: Params) {
  try {
    const session = await requireSession()
    const input = commentSchema.parse(await request.json())

    const [comment] = await db
      .insert(schema.comments)
      .values({
        body: input.body,
        pinId: params.id,
        userId: session.user!.id,
      })
      .returning()

    return NextResponse.json(comment, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}
