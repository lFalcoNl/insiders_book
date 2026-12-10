import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { UPLOADS_DIR } from '../middleware/upload';

export const UPLOADS_URL_PREFIX = `${env.API_URL}/uploads/`;

export const uploadedFileUrl = (fileName: string) => `${UPLOADS_URL_PREFIX}${fileName}`;

export const removeUploadedFile = async (fileUrl: string | null | undefined) => {
  if (!fileUrl?.startsWith(UPLOADS_URL_PREFIX)) return;
  await fs.rm(path.join(UPLOADS_DIR, path.basename(fileUrl)), { force: true });
};
