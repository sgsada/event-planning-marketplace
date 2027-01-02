
import api from './api';

export type QuotationStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'cancelled';

export interface QuotationItem {
  name: string;
  description?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface CustomerQuotation {
    _id: string;
    quotationType?: 'event' | 'enquiry';

    enquiryId?: string;
    customerId: string;
    organizerId: string;
    eventId?: string | { _id?: string } | null;
    organizerServiceId: string;

    title: string;
    description: string;

    items: QuotationItem[];
    subtotal: number;
    discount: number;
    totalAmount: number;
    currency: string;

    termsAndConditions?: string;
    validUntil: string;

    status: QuotationStatus;
    createdAt: string;
    updatedAt: string;
}

export interface CreateQuotationPayload {
  enquiryId: string;
  organizerServiceId: string;
  title: string;
  description: string;
  items: {
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
  }[];
  discount: number;
  termsAndConditions?: string;
  validUntil: string;
}

export interface CreateEventQuotationPayload {
  eventId: string;
  items: {
    name: string;
    description?: string;
    quantity: number;
    unitPrice: number;
  }[];
  discount?: number;
  termsAndConditions?: string;
  validUntil: string;
}

interface QuotationsResponse {
  success: boolean;
  data: {
    quotations: CustomerQuotation[];
  };
}

interface QuotationResponse {
  success: boolean;
  message: string;
  data: {
    quotation: CustomerQuotation;
  };
}

export const getMyCustomerQuotations = async (): Promise<
  CustomerQuotation[]
> => {
  const response = await api.get<QuotationsResponse>('/quotations/customer');

  return response.data.data.quotations || [];
};

export const getMyOrganizerQuotations = async (): Promise<
  CustomerQuotation[]
> => {
  const response = await api.get<QuotationsResponse>('/quotations/organizer');

  return response.data.data.quotations || [];
};

export const createOrganizerQuotation = async (
  payload: CreateQuotationPayload,
): Promise<CustomerQuotation> => {
  const response = await api.post<QuotationResponse>(
    '/quotations',
    payload,
  );

  return response.data.data.quotation;
};

export const createEventQuotation = async (
  payload: CreateEventQuotationPayload,
): Promise<CustomerQuotation> => {
  const response = await api.post<QuotationResponse>(
    '/quotations/event',
    payload,
  );

  return response.data.data.quotation;
};

export const acceptQuotation = async (
  quotationId: string,
): Promise<CustomerQuotation> => {
  const response = await api.patch<QuotationResponse>(
    `/quotations/${quotationId}/accept`,
  );

  return response.data.data.quotation;
};

export const rejectQuotation = async (
  quotationId: string,
): Promise<CustomerQuotation> => {
  const response = await api.patch<QuotationResponse>(
    `/quotations/${quotationId}/reject`,
  );

  return response.data.data.quotation;
};
