
import { Readable } from 'node:stream';
import cloudinary from '../config/cloudinary.js';

interface UploadResult {
  mediaUrl: string;
  publicId: string;
  mediaType: 'image' | 'video';
  thumbnailUrl?: string;
}

interface UploadFile {
  buffer: Buffer;
  mimetype: string;
}

export const uploadToCloudinary = (
  file: UploadFile,
  folder = 'birthday-organizer/gallery',
): Promise<UploadResult> => {
  return new Promise((resolve, reject) => {
    const mediaType = file.mimetype.startsWith('video/')
      ? 'video'
      : 'image';

    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: mediaType,
      },
      (error, result) => {
        if (error || !result) {
          return reject(error || new Error('Cloudinary upload failed'));
        }

        resolve({
          mediaUrl: result.secure_url,
          publicId: result.public_id,
          mediaType,
          ...(mediaType === 'video' && {
            thumbnailUrl: cloudinary.url(result.public_id, {
              resource_type: 'video',
              format: 'jpg',
              transformation: [{ width: 500, crop: 'limit' }],
            }),
          }),
        });
      },
    );

    Readable.from(file.buffer).pipe(uploadStream);
  });
};
