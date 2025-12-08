'use server'

import { and, desc, eq, or } from 'drizzle-orm'
import { revalidatePath } from 'next/cache'
import { db, schema } from '@/db'
import { requireSession } from '@/lib/session'
import { commentSchema, createPinSchema } from '@/lib/validators'

export async function createPin(formData: {
  title: string
  about?: string
  destination?: string
  imageUrl: string
  categorySlug: string
}) {
  const session = await requireSession()
  const input = createPinSchema.parse(formData)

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

  revalidatePath('/')
  return pin
}

export async function savePin(pinId: string) {
  const session = await requireSession()
  await db
    .insert(schema.saves)
    .values({ pinId, userId: session.user!.id })
    .onConflictDoNothing()

  revalidatePath('/')
  revalidatePath(`/pin/${pinId}`)
  return { ok: true }
}

export async function unsavePin(pinId: string) {
  const session = await requireSession()
  await db
    .delete(schema.saves)
    .where(and(eq(schema.saves.pinId, pinId), eq(schema.saves.userId, session.user!.id)))

  revalidatePath('/')
  revalidatePath(`/pin/${pinId}`)
  return { ok: true }
}

export async function addComment(pinId: string, body: string) {
  const session = await requireSession()
  const input = commentSchema.parse({ body })

  const [comment] = await db
    .insert(schema.comments)
    .values({ pinId, userId: session.user!.id, body: input.body })
    .returning()

  revalidatePath(`/pin/${pinId}`)
  return comment
}

export async function getPins(opts?: { category?: string; search?: string }) {
  const pins = await db.query.pins.findMany({
    where(fields, { eq, ilike, or, and }) {
      const filters = []
      if (opts?.category) filters.push(eq(fields.categorySlug, opts.category))
      if (opts?.search) {
        filters.push(
          or(
            ilike(fields.title, `%${opts.search}%`),
            ilike(fields.about, `%${opts.search}%`),
            ilike(fields.destination, `%${opts.search}%`),
          ),
        )
      }
      if (!filters.length) return undefined
      if (filters.length === 1) return filters[0]
      return and(...filters)
    },
    orderBy: desc(schema.pins.createdAt),
    with: {
      user: true,
      category: true,
      saves: true,
    },
  })
  return pins
}

export type PinWithRelations = Awaited<ReturnType<typeof getPins>>[number]

export async function getPinDetail(pinId: string) {
  const pin = await db.query.pins.findFirst({
    where: (fields, { eq }) => eq(fields.id, pinId),
    with: {
      user: true,
      category: true,
      saves: { with: { user: true } },
      comments: {
        orderBy: desc(schema.comments.createdAt),
        with: { user: true },
      },
    },
  })
  return pin
}

export async function getSavedPins(userId: string) {
  const saves = await db.query.saves.findMany({
    where: (fields, { eq }) => eq(fields.userId, userId),
    with: {
      pin: {
        with: {
          user: true,
          category: true,
          saves: true,
        },
      },
    },
  })

  return saves
    .map((save) => save.pin)
    .filter(Boolean) as PinWithRelations[]
}
