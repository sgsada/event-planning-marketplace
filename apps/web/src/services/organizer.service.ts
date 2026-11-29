
import api from './api';

export type BusinessCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export interface OrganizerProfilePayload {
  businessName: string;
  description?: string;
  businessCategory: BusinessCategory;
  contactPerson: string;
  businessEmail: string;
  businessMobile: string;
  businessAddress: string;
  serviceAreas: string[];
}

export interface OrganizerProfile extends OrganizerProfilePayload {
  _id: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

interface OrganizerProfileResponse {
  success: boolean;
  message?: string;
  data: {
    profile: OrganizerProfile;
  };
}

export const createOrganizerProfile = async (
  payload: OrganizerProfilePayload,
): Promise<OrganizerProfile> => {
  const response = await api.post<OrganizerProfileResponse>(
    '/organizers/profile',
    payload,
  );

  return response.data.data.profile;
};

export const getOrganizerProfile = async (): Promise<OrganizerProfile> => {
  const response = await api.get<OrganizerProfileResponse>(
    '/organizers/profile',
  );

  return response.data.data.profile;
};

export const updateOrganizerProfile = async (
  payload: Partial<OrganizerProfilePayload>,
): Promise<OrganizerProfile> => {
  const response = await api.put<OrganizerProfileResponse>(
    '/organizers/profile',
    payload,
  );

  return response.data.data.profile;
};
