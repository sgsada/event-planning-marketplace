
import api from './api';

export type GalleryOccasion =
  | 'birthday'
  | 'wedding'
  | 'engagement'
  | 'anniversary'
  | 'baby-shower'
  | 'graduation'
  | 'corporate'
  | 'other';

export type GalleryCategory =
  | 'decoration'
  | 'birthday-theme'
  | 'balloon-decoration'
  | 'stage-decoration'
  | 'other';

export type GalleryMediaType = 'image' | 'video';

export interface DecorationPackageItem {
  _id?: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  isIncluded: boolean;
  isRemovable: boolean;
  isQuantityEditable: boolean;
  minQuantity: number;
  maxQuantity?: number;
}

export interface OrganizerGalleryItem {
  _id: string;
  organizerId:
    | string
    | {
        _id: string;
        businessName?: string;
        name?: string;
      };
  title: string;
  description?: string;
  category: GalleryCategory;
  occasion: GalleryOccasion;
  theme: string;
  decorationType?: string;
  characterName?: string;
  birthdayNumber?: number;
  packagePrice: number;
  packageItems: DecorationPackageItem[];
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
  occasion: GalleryOccasion;
  theme: string;
  decorationType?: string;
  characterName?: string;
  birthdayNumber?: number;
  packagePrice: number;
  packageItems: DecorationPackageItem[];
  file: File;
}

export interface UpdateGalleryInput {
  title?: string;
  description?: string;
  category?: GalleryCategory;
  occasion?: GalleryOccasion;
  theme?: string;
  decorationType?: string;
  characterName?: string;
  birthdayNumber?: number;
  packagePrice?: number;
  packageItems?: DecorationPackageItem[];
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

// Customer package customisation types

export interface CustomerPackageCustomizationInput {
  galleryPackageId: string;
  packageItems: {
    sourceItemId?: string;
    serviceId?: string;
    quantity: number;
    isIncluded: boolean;
  }[];
}

export interface CustomerCustomizedPackageItem {
  _id?: string;
  sourceItemId?: string;
  serviceId?: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  isIncluded: boolean;
}

export interface CustomerPackageCustomization {
  _id: string;
  customerId: string;
  galleryPackageId: string;
  organizerId: string;
  title: string;
  description?: string;
  category: string;
  occasion: string;
  theme?: string;
  mediaUrl: string;
  packageItems: CustomerCustomizedPackageItem[];
  packagePrice: number;
  isCustomised: boolean;
  createdAt: string;
  updatedAt: string;
}

interface CustomerPackageCustomizationResponse {
  success: boolean;
  message?: string;
  data?: {
    customization: CustomerPackageCustomization;
  };
}

// Get logged-in organizer's gallery.
export const getOrganizerGallery = async (): Promise<
  OrganizerGalleryItem[]
> => {
  const response = await api.get<GalleryResponse>('/organizers/gallery');

  return response.data.data?.gallery ?? [];
};

// Get public gallery by occasion and theme.
export const getPublicGalleryByTheme = async (
  theme: string,
  occasion: GalleryOccasion = 'birthday',
): Promise<OrganizerGalleryItem[]> => {
  const response = await api.get<GalleryResponse>(
    `/organizers/gallery/theme/${encodeURIComponent(theme)}`,
    {
      params: { occasion },
    },
  );

  return response.data.data?.gallery ?? [];
};

// Upload gallery image/video with package details.
export const uploadOrganizerGalleryItem = async (
  input: CreateGalleryInput,
): Promise<OrganizerGalleryItem> => {
  const formData = new FormData();

  formData.append('title', input.title);
  formData.append('description', input.description ?? '');
  formData.append('category', input.category);
  formData.append('occasion', input.occasion);
  formData.append('theme', input.theme);
  formData.append('decorationType', input.decorationType ?? '');
  formData.append('characterName', input.characterName ?? '');

  if (input.birthdayNumber !== undefined) {
    formData.append('birthdayNumber', String(input.birthdayNumber));
  }

  formData.append('packagePrice', String(input.packagePrice));
  formData.append('packageItems', JSON.stringify(input.packageItems));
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

// Update gallery item and package details.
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

// Delete gallery item.
export const deleteOrganizerGalleryItem = async (
  galleryId: string,
): Promise<void> => {
  await api.delete(`/organizers/gallery/${galleryId}`);
};

// Get customer's saved shortlist.
export const getMyShortlist = async (): Promise<
  CustomerShortlistItem[]
> => {
  const response = await api.get<ShortlistResponse>(
    '/organizers/gallery/shortlist',
  );

  return response.data.data?.shortlist ?? [];
};

// Add image to customer's shortlist.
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

// Remove image from customer's shortlist.
export const removeFromShortlist = async (
  galleryItemId: string,
): Promise<void> => {
  await api.delete(`/organizers/gallery/shortlist/${galleryItemId}`);
};

// Save customer's customised package.
export const saveCustomerPackageCustomization = async (
  input: CustomerPackageCustomizationInput,
): Promise<CustomerPackageCustomization> => {
  const response =
    await api.post<CustomerPackageCustomizationResponse>(
      '/bookings/customised-packages',
      input,
    );

  const customization = response.data.data?.customization;

  if (!customization) {
    throw new Error(
      response.data.message || 'Unable to save customised package',
    );
  }

  return customization;
};

// Get a previously saved customised package.
export const getCustomerPackageCustomization = async (
  customizationId: string,
): Promise<CustomerPackageCustomization> => {
  const response =
    await api.get<CustomerPackageCustomizationResponse>(
      `/bookings/customised-packages/${customizationId}`,
    );

  const customization = response.data.data?.customization;

  if (!customization) {
    throw new Error(
      response.data.message || 'Unable to load customised package',
    );
  }

  return customization;
};
