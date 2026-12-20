import mongoose, { type Connection, type Model, type Schema } from 'mongoose'

/**
 * Safely returns an existing compiled model on the given connection (or default
 * mongoose instance) or compiles and registers a new one. Prevents OverwriteModelError
 * in serverless / HMR runtimes.
 */
export function getOrCreateModel<T>(
  name: string,
  schema: Schema<T>,
  connection: Connection = mongoose.connection
): Model<T> {
  const existing = connection.models[name]
  if (existing) return existing as unknown as Model<T>
  return connection.model<T>(name, schema)
}

/**
 * Normalizes Vietnamese/Unicode text to lowercase ASCII for search fields.
 */
export function toNormalize(input: string): string {
  return String(input || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim()
}

/**
 * Converts a string into a URL-safe slug.
 */
export function toSlug(input: string): string {
  return toNormalize(input)
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}
