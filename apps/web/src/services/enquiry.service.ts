
import api from './api';

export type EnquiryServiceType =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type EnquiryStatus =
  | 'pending'
  | 'responded'
  | 'accepted'
  | 'rejected'
  | 'closed';

export interface EnquiryEvent {
  _id: string;
  birthdayPersonName?: string;
  age?: number;
  eventDate?: string;
  eventTime?: string;
  theme?: string;
  guestCount?: number;
  venueAddress?: string;
  budget?: number;
}

export interface EnquiryCustomer {
  _id: string;
  fullName?: string;
  email?: string;
  mobile?: string;
}

export interface CustomerEnquiry {
  _id: string;
  customerId: string;
  eventId: EnquiryEvent;
  organizerServiceId?: string;
  serviceType: EnquiryServiceType;
  message: string;
  status: EnquiryStatus;
  organizerResponse?: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerEnquiry
  extends Omit<CustomerEnquiry, 'customerId'> {
  customerId: EnquiryCustomer;
}

export interface CreateEnquiryPayload {
  eventId: string;
  organizerServiceId: string;
  message: string;
}

interface EnquiriesResponse {
  success: boolean;
  data: CustomerEnquiry[];
}

interface OrganizerEnquiriesResponse {
  success: boolean;
  data: OrganizerEnquiry[];
}

interface SingleEnquiryResponse {
  success: boolean;
  message?: string;
  data: OrganizerEnquiry;
}

interface CreateEnquiryResponse {
  success: boolean;
  message?: string;
  data: CustomerEnquiry;
}

// Customer: Create an enquiry for an organizer service
export const createEnquiry = async (
  payload: CreateEnquiryPayload,
): Promise<CustomerEnquiry> => {
  const response = await api.post<CreateEnquiryResponse>(
    '/enquiries',
    payload,
  );

  return response.data.data;
};

// Customer: Get my enquiries
export const getMyEnquiries = async (): Promise<CustomerEnquiry[]> => {
  const response = await api.get<EnquiriesResponse>('/enquiries');
  return response.data.data;
};

// Customer: Close an enquiry
export const closeEnquiry = async (enquiryId: string): Promise<void> => {
  await api.patch(`/enquiries/${enquiryId}/close`);
};

// Organizer: Get enquiries assigned to me
export const getMyOrganizerEnquiries = async (): Promise<
  OrganizerEnquiry[]
> => {
  const response = await api.get<OrganizerEnquiriesResponse>(
    '/enquiries/organizer',
  );

  return response.data.data;
};

// Organizer: Respond to an enquiry
export const respondToOrganizerEnquiry = async (
  enquiryId: string,
  organizerResponse: string,
): Promise<OrganizerEnquiry> => {
  const response = await api.post<SingleEnquiryResponse>(
    `/enquiries/${enquiryId}/respond`,
    { organizerResponse },
  );

  return response.data.data;
};
