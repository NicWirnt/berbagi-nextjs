import { NextResponse } from 'next/server'
import { db, schema } from '@/db'
import { defaultCategories } from '@/lib/categories'

export async function POST(request: Request) {
  const secret = process.env.SEED_SECRET
  if (secret && request.headers.get('x-seed-secret') !== secret) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
  }

  await db.insert(schema.categories).values(defaultCategories).onConflictDoNothing()
  return NextResponse.json({ ok: true, inserted: defaultCategories.length })
}
