import { z } from 'zod'

export const createPinSchema = z.object({
  title: z.string().min(1),
  about: z.string().optional(),
  destination: z.string().url().optional(),
  imageUrl: z.string().url(),
  categorySlug: z.string().min(1),
})

export const commentSchema = z.object({
  body: z.string().min(1).max(500),
})

export const saveSchema = z.object({
  pinId: z.string().uuid(),
})

export const createCategorySchema = z.object({
  name: z.string().min(2).max(50),
  imageUrl: z.string().url().optional(),
})
