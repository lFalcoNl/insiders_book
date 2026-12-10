import multer from 'multer';
import { HttpError } from '../lib/http-error';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const uploadImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE },
  fileFilter: (_req, file, callback) => {
    if (IMAGE_TYPES.includes(file.mimetype)) {
      callback(null, true);
      return;
    }
    callback(new HttpError(400, 'Only JPEG, PNG or WebP images are allowed'));
  }
}).single('image');
