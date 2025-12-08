import crypto from 'node:crypto'
import { S3_BUCKET } from './s3'

export function buildS3Key(fileName: string) {
  // Store in pins/ and keep filenames unique with a UUID prefix
  return `pins/${crypto.randomUUID()}-${fileName}`
}

export function buildS3ObjectUrl(key: string) {
  if (!S3_BUCKET) throw new Error('Missing S3_BUCKET')
  const region = process.env.S3_REGION
  return `https://${S3_BUCKET}.s3.${region}.amazonaws.com/${key}`
}
