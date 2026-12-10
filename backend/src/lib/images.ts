import { randomUUID } from 'node:crypto';
import { del, put } from '@vercel/blob';
import { env } from '../config/env';
import { HttpError } from './http-error';

export type UploadedImage = Pick<Express.Multer.File, 'buffer' | 'mimetype'>;

type ImageFolder = 'covers' | 'avatars';

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;
const BLOB_HOST_SUFFIX = '.public.blob.vercel-storage.com';
const EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp'
};

const isStoredImage = (imageUrl: string) => {
  try {
    return new URL(imageUrl).hostname.endsWith(BLOB_HOST_SUFFIX);
  } catch {
    return false;
  }
};

export const saveImage = async ({ buffer, mimetype }: UploadedImage, folder: ImageFolder) => {
  if (!env.BLOB_READ_WRITE_TOKEN) {
    throw new HttpError(503, 'Image uploads are not available right now. Use an image link instead.');
  }

  const { url } = await put(`${folder}/${randomUUID()}.${EXTENSIONS[mimetype]}`, buffer, {
    access: 'public',
    contentType: mimetype,
    cacheControlMaxAge: ONE_YEAR_SECONDS,
    token: env.BLOB_READ_WRITE_TOKEN
  });
  return url;
};

export const removeImage = async (imageUrl: string | null | undefined) => {
  if (!imageUrl || !isStoredImage(imageUrl) || !env.BLOB_READ_WRITE_TOKEN) return;

  try {
    await del(imageUrl, { token: env.BLOB_READ_WRITE_TOKEN });
  } catch (error) {
    console.error('[images] Could not remove', imageUrl, error);
  }
};
