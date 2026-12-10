import crypto from 'node:crypto';
import path from 'node:path';
import multer from 'multer';
import { HttpError } from '../lib/http-error';

export const UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export const uploadImage = multer({
  storage: multer.diskStorage({
    destination: UPLOADS_DIR,
    filename: (_req, file, callback) =>
      callback(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
  }),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (_req, file, callback) => {
    if (ALLOWED_TYPES.has(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new HttpError(400, 'Only JPEG, PNG or WebP images are allowed'));
  }
}).single('image');
