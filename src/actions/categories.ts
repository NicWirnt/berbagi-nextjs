'use server'

import { asc, eq } from 'drizzle-orm'
import { db, schema } from '@/db'
import { createCategorySchema } from '@/lib/validators'

export async function getCategories() {
  return db.select().from(schema.categories).orderBy(asc(schema.categories.name))
}

function slugify(input: string) {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export async function createCategory(input: { name: string; imageUrl?: string }) {
  const parsed = createCategorySchema.parse(input)
  const slug = slugify(parsed.name)
  if (!slug) throw new Error('Invalid category name')

  const existing = await db.query.categories.findFirst({
    where: (fields, { eq }) => eq(fields.slug, slug),
  })
  if (existing) return existing

  const [cat] = await db
    .insert(schema.categories)
    .values({ slug, name: parsed.name, imageUrl: parsed.imageUrl })
    .onConflictDoNothing()
    .returning()

  return cat
}
