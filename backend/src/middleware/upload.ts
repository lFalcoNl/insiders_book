import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { HttpError } from '../lib/http-error';

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp'
};

export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, callback) =>
      callback(null, `${crypto.randomUUID()}${IMAGE_EXTENSIONS[file.mimetype]}`)
  }),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (_req, file, callback) => {
    if (file.mimetype in IMAGE_EXTENSIONS) {
      callback(null, true);
      return;
    }
    callback(new HttpError(400, 'Only JPEG, PNG or WebP images are allowed'));
  }
}).single('image');
