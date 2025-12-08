import { NextResponse } from 'next/server'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { PutObjectCommand } from '@aws-sdk/client-s3'
import crypto from 'node:crypto'
import { s3, S3_BUCKET } from '@/lib/s3'
import { requireSession } from '@/lib/session'

export async function POST(request: Request) {
  try {
    const session = await requireSession()
    if (!S3_BUCKET) {
      return NextResponse.json({ message: 'Missing S3_BUCKET' }, { status: 500 })
    }

    const { fileName, contentType } = await request.json()

    if (!fileName || !contentType) {
      return NextResponse.json(
        { message: 'fileName and contentType are required' },
        { status: 400 },
      )
    }

    const key = `pins/${session.user!.id}/${crypto.randomUUID()}-${fileName}`

    const command = new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      ContentType: contentType,
    })

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 * 5 })

    return NextResponse.json({
      uploadUrl,
      key,
      objectUrl: `https://${S3_BUCKET}.s3.${process.env.S3_REGION}.amazonaws.com/${key}`,
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'UNAUTHORIZED') {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 })
    }
    throw error
  }
}
