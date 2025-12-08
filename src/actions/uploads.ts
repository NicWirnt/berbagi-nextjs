"use server";

import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import { requireSession } from "@/lib/session";
import { s3, S3_BUCKET } from "@/lib/s3";
import { buildS3Key, buildS3ObjectUrl } from "@/lib/storage";

export async function createPresignedUpload(input: {
  fileName: string;
  contentType: string;
}) {
  const session = await requireSession();
  if (!S3_BUCKET) throw new Error("Missing S3_BUCKET");
  if (!input.fileName || !input.contentType)
    throw new Error("fileName and contentType are required");

  const key = buildS3Key(input.fileName);
  const command = new PutObjectCommand({
    Bucket: S3_BUCKET,
    Key: key,
    ContentType: input.contentType,
  });

  const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 60 * 5 });

  return {
    uploadUrl,
    key,
    objectUrl: buildS3ObjectUrl(key),
  };
}
