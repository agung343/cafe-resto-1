import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'


export const s3 = new S3Client({
  region: 'auto',
  endpoint: process.env.CLOUDFLARE_R2_URL as string,
  credentials: {
    accessKeyId: process.env.CLOUDFLARE_R2_ACCESS_ID as string,
    secretAccessKey:
      process.env.CLOUDFLARE_R2_ACCESS_SECRET as string,
  },
})

export async function getImageUrl(file: string) {
    const url = await getSignedUrl(s3, new GetObjectCommand({Bucket: 'cafe-resto', Key: file}), {
        expiresIn: 3600
    })

    return url
}

export async function uploadImage(file: File) {
  const allowedType = ['image/png', 'image/jpeg', 'image/jpg']
  
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)

  if (!file || !allowedType.includes(file.type)) return;
  await s3.send(
    new PutObjectCommand({
      Bucket: 'cafe-resto',
      Key: file.name,
      Body: buffer,
      ContentType: file.type,
      ContentLength: file.size
    })
  )
}