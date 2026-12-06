import { z } from 'zod'
import { PublicTimestampSchema } from '../../common.js'

export const PublicInquiryTypeSchema = z.enum([
  'contact',
  'wholesale',
  'warranty',
  'support'
])
export type PublicInquiryType = z.infer<typeof PublicInquiryTypeSchema>

/**
 * Public inquiry submission payload (`POST /api/v1/public/inquiries`).
 * Strips any client-supplied internal fields (`status`, `priority`, `assignee`, `internalNote`, `source`).
 */
export const PublicCreateInquiryRequestSchema = z.object({
  type: PublicInquiryTypeSchema.optional().default('contact'),
  customerName: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(40).optional().default(''),
  email: z.string().trim().max(180).optional().default(''),
  company: z.string().trim().max(180).optional().default(''),
  subject: z.string().trim().min(1).max(200),
  message: z.string().trim().min(1).max(2000)
})
export type PublicCreateInquiryRequest = z.infer<typeof PublicCreateInquiryRequestSchema>
export type PublicCreateInquiryInput = z.input<typeof PublicCreateInquiryRequestSchema>

export const PublicCreateInquiryResponseSchema = z.object({
  ok: z.literal(true),
  ticketCode: z.string().min(1),
  status: z.literal('new'),
  createdAt: PublicTimestampSchema
})
export type PublicCreateInquiryResponse = z.infer<typeof PublicCreateInquiryResponseSchema>
