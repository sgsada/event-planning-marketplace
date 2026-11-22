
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
  eventDate?: string;
  theme?: string;
}

export interface CustomerEnquiry {
  _id: string;
  customerId: string;
  eventId: EnquiryEvent;
  serviceType: EnquiryServiceType;
  message: string;
  status: EnquiryStatus;
  organizerResponse?: string;
  createdAt: string;
  updatedAt: string;
}

interface EnquiriesResponse {
  success: boolean;
  data: CustomerEnquiry[];
}

export const getMyEnquiries = async (): Promise<CustomerEnquiry[]> => {
  const response = await api.get<EnquiriesResponse>('/enquiries');
  return response.data.data;
};

export const closeEnquiry = async (enquiryId: string): Promise<void> => {
  await api.patch(`/enquiries/${enquiryId}/close`);
};
