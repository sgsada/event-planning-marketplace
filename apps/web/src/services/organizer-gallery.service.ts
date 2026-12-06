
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

export interface CustomerShortlistItem {
  _id: string;
  customerId: string;
  galleryItemId: OrganizerGalleryItem | string;
  createdAt: string;
  updatedAt: string;
}

interface ShortlistResponse {
  success?: boolean;
  message?: string;
  data?: {
    shortlist: CustomerShortlistItem[];
  };
}

interface SingleShortlistResponse {
  success?: boolean;
  message?: string;
  data?: {
    shortlistItem: CustomerShortlistItem;
  };
}

// Get logged-in organizer's gallery
export const getOrganizerGallery = async (): Promise<
  OrganizerGalleryItem[]
> => {
  const response = await api.get<GalleryResponse>('/organizers/gallery');

  return response.data.data?.gallery ?? [];
};

// Get public gallery by birthday theme
export const getPublicGalleryByTheme = async (
  theme: string,
): Promise<OrganizerGalleryItem[]> => {
  const response = await api.get<GalleryResponse>(
    `/organizers/gallery/theme/${encodeURIComponent(theme)}`,
  );

  return response.data.data?.gallery ?? [];
};

// Upload gallery image/video
export const uploadOrganizerGalleryItem = async (
  input: CreateGalleryInput,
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
    },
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
  input: UpdateGalleryInput,
): Promise<OrganizerGalleryItem> => {
  const response = await api.patch<SingleGalleryResponse>(
    `/organizers/gallery/${galleryId}`,
    input,
  );

  const galleryItem = response.data.data?.galleryItem;

  if (!galleryItem) {
    throw new Error(response.data.message || 'Gallery update failed');
  }

  return galleryItem;
};

// Delete gallery item
export const deleteOrganizerGalleryItem = async (
  galleryId: string,
): Promise<void> => {
  await api.delete(`/organizers/gallery/${galleryId}`);
};

// Get customer's saved shortlist
export const getMyShortlist = async (): Promise<
  CustomerShortlistItem[]
> => {
  const response = await api.get<ShortlistResponse>(
    '/organizers/gallery/shortlist',
  );

  return response.data.data?.shortlist ?? [];
};

// Add image to customer's shortlist
export const addToShortlist = async (
  galleryItemId: string,
): Promise<CustomerShortlistItem> => {
  const response = await api.post<SingleShortlistResponse>(
    `/organizers/gallery/shortlist/${galleryItemId}`,
  );

  const shortlistItem = response.data.data?.shortlistItem;

  if (!shortlistItem) {
    throw new Error(response.data.message || 'Unable to shortlist photo');
  }

  return shortlistItem;
};

// Remove image from customer's shortlist
export const removeFromShortlist = async (
  galleryItemId: string,
): Promise<void> => {
  await api.delete(
    `/organizers/gallery/shortlist/${galleryItemId}`,
  );
};
