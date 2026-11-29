import { Router } from 'express';

import authMiddleware from '../../middlewares/auth.middleware.js';
import galleryUpload from '../../middlewares/gallery-upload.middleware.js';

import {
  getMyGallery,
  createGalleryItem,
  updateGalleryItem,
  removeGalleryItem,
} from './organizer-gallery.controller.js';

const organizerGalleryRouter = Router();

organizerGalleryRouter.use(authMiddleware);

organizerGalleryRouter.get('/', getMyGallery);
organizerGalleryRouter.post('/', galleryUpload.single('file'), createGalleryItem);
organizerGalleryRouter.patch('/:id', updateGalleryItem);
organizerGalleryRouter.delete('/:id', removeGalleryItem);

export default organizerGalleryRouter;