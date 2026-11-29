import { z } from 'zod';

const galleryCategories = [
  'decoration',
  'birthday-theme',
  'balloon-decoration',
  'stage-decoration',
  'other',
] as const;

export const createOrganizerGallerySchema = z.object({
  title: z.string().trim().min(1).max(150),
  description: z.string().trim().max(1000).optional(),
  category: z.enum(galleryCategories),
  theme: z.string().trim().min(1).max(100).optional(),
});

export const updateOrganizerGallerySchema = z.object({
  title: z.string().trim().min(1).max(150).optional(),
  description: z.string().trim().max(1000).optional(),
  category: z.enum(galleryCategories).optional(),
  theme: z.string().trim().min(1).max(100).optional(),
  isActive: z.boolean().optional(),
  isCover: z.boolean().optional(),
});

export type CreateOrganizerGalleryInput = z.infer<
  typeof createOrganizerGallerySchema
>;

export type UpdateOrganizerGalleryInput = z.infer<
  typeof updateOrganizerGallerySchema
>;