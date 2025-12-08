import { NextResponse } from 'next/server'
import { asc } from 'drizzle-orm'
import { db, schema } from '@/db'

export async function GET() {
  const categories = await db.select().from(schema.categories).orderBy(asc(schema.categories.name))
  return NextResponse.json(categories)
}
