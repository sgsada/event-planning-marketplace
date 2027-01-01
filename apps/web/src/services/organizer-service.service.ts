
import api from './api';

export type ServiceCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type PricingType = 'fixed';


export interface ServiceItemPayload {
  _id?: string;
  itemName: string;
  quantity: number;
  price: number;
  total: number;
}

export interface OrganizerServicePayload {
  serviceName: string;
  category: ServiceCategory;
  description: string;
  pricingType: PricingType;
  items: ServiceItemPayload[];
  totalPrice: number;
  price?: number;
  images?: string[];
  isActive?: boolean;
}

export interface OrganizerService extends OrganizerServicePayload {
  _id: string;
  organizerId: string;
  images: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PublicOrganizerService extends OrganizerService {
  organizer: {
    businessName: string;
    description?: string;
    businessCategory: ServiceCategory;
    businessAddress: string;
    serviceAreas: string[];
    businessMobile: string;
    businessEmail: string;
    logo?: string;
  } | null;
}

interface OrganizerServicesResponse {
  success: boolean;
  message?: string;
  data: {
    services?: OrganizerService[];
    service?: OrganizerService;
  };
}

interface PublicOrganizerServicesResponse {
  success: boolean;
  data: {
    services: PublicOrganizerService[];
  };
}

export const createOrganizerService = async (
  payload: OrganizerServicePayload,
): Promise<OrganizerService> => {
  const response = await api.post<OrganizerServicesResponse>(
    '/organizer-services',
    payload,
  );

  return response.data.data.service!;
};

export const getMyOrganizerServices = async (): Promise<OrganizerService[]> => {
  const response = await api.get<OrganizerServicesResponse>(
    '/organizer-services',
  );

  return response.data.data.services || [];
};

export const getOrganizerServiceById = async (
  serviceId: string,
): Promise<OrganizerService> => {
  const response = await api.get<OrganizerServicesResponse>(
    `/organizer-services/${serviceId}`,
  );

  return response.data.data.service!;
};

export const updateOrganizerService = async (
  serviceId: string,
  payload: Partial<OrganizerServicePayload>,
): Promise<OrganizerService> => {
  const response = await api.put<OrganizerServicesResponse>(
    `/organizer-services/${serviceId}`,
    payload,
  );

  return response.data.data.service!;
};

export const deleteOrganizerService = async (
  serviceId: string,
): Promise<void> => {
  await api.delete(`/organizer-services/${serviceId}`);
};

export const getAvailableOrganizerServices = async (): Promise<
  PublicOrganizerService[]
> => {
  const response = await api.get<PublicOrganizerServicesResponse>(
    '/organizer-services/public',
  );

  return response.data.data.services;
};
