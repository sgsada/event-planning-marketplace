
import api from './api';

export type GalleryCategory =
  | 'decoration'
  | 'birthday-theme'
  | 'balloon-decoration'
  | 'stage-decoration'
  | 'other';

export type GalleryMediaType = 'image' | 'video';

export interface OrganizerGalleryItem {
  _id: string;
  organizerId: string | {
    _id: string;
    businessName?: string;
    name?: string;
  };
  title: string;
  description?: string;
  category: GalleryCategory;
  theme?: string;
  mediaType: GalleryMediaType;
  mediaUrl: string;
  thumbnailUrl?: string;
  isActive: boolean;
  isCover: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateGalleryInput {
  title: string;
  description?: string;
  category: GalleryCategory;
  theme: string;
  file: File;
}

export interface UpdateGalleryInput {
  title?: string;
  description?: string;
  category?: GalleryCategory;
  theme?: string;
  isActive?: boolean;
  isCover?: boolean;
}

interface GalleryResponse {
  success?: boolean;
  message?: string;
  data?: {
    gallery: OrganizerGalleryItem[];
  };
}

interface SingleGalleryResponse {
  success?: boolean;
  message?: string;
  data?: {
    galleryItem: OrganizerGalleryItem;
  };
}

// Get logged-in organizer's gallery
export const getOrganizerGallery = async (): Promise<
  OrganizerGalleryItem[]
> => {
  const response = await api.get<GalleryResponse>('/organizers/gallery');

  return response.data.data?.gallery ?? [];
};

// Get public gallery by birthday theme (all organizers)
export const getPublicGalleryByTheme = async (
  theme: string
): Promise<OrganizerGalleryItem[]> => {
  const response = await api.get<GalleryResponse>(
    `/organizers/gallery/theme/${encodeURIComponent(theme)}`
  );

  return response.data.data?.gallery ?? [];
};

// Upload gallery image/video
export const uploadOrganizerGalleryItem = async (
  input: CreateGalleryInput
): Promise<OrganizerGalleryItem> => {
  const formData = new FormData();

  formData.append('title', input.title);
  formData.append('description', input.description ?? '');
  formData.append('category', input.category);
  formData.append('theme', input.theme);
  formData.append('file', input.file);

  const response = await api.post<SingleGalleryResponse>(
    '/organizers/gallery',
    formData,
    {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  );

  const galleryItem = response.data.data?.galleryItem;

  if (!galleryItem) {
    throw new Error(response.data.message || 'Gallery upload failed');
  }

  return galleryItem;
};

// Update gallery item
export const updateOrganizerGalleryItem = async (
  galleryId: string,
  input: UpdateGalleryInput
): Promise<OrganizerGalleryItem> => {
  const response = await api.patch<SingleGalleryResponse>(
    `/organizers/gallery/${galleryId}`,
    input
  );

  const galleryItem = response.data.data?.galleryItem;

  if (!galleryItem) {
    throw new Error(response.data.message || 'Gallery update failed');
  }

  return galleryItem;
};

// Delete gallery item
export const deleteOrganizerGalleryItem = async (
  galleryId: string
): Promise<void> => {
  await api.delete(`/organizers/gallery/${galleryId}`);
};
