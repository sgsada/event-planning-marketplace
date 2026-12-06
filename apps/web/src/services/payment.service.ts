
import api from './api';

export interface CreatePaymentOrderResponse {
  paymentId: string;
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
}

export interface VerifyPaymentPayload {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

export interface VerifyPaymentResponse {
  success: boolean;
  message: string;
  payment?: {
    _id: string;
    status: string;
  };
  commission?: {
    grossAmount: number;
    commissionRateBps: number;
    commissionAmount: number;
    organizerAmount: number;
    currency: string;
  };
}

interface CreateOrderApiResponse {
  success: boolean;
  message: string;
  data: CreatePaymentOrderResponse;
}

interface VerifyPaymentApiResponse {
  success: boolean;
  message: string;
  data: VerifyPaymentResponse;
}

export interface OrganizerCommission {
  _id: string;
  bookingId: string;
  paymentId: string;
  grossAmount: number;
  commissionRateBps: number;
  commissionAmount: number;
  organizerAmount: number;
  currency: string;
  status: 'pending' | 'available' | 'paid' | 'reversed';
  createdAt: string;
  updatedAt: string;
}

export interface OrganizerPayment {
  _id: string;
  bookingId: string;
  quotationId: string;
  customerId: string;
  organizerId: string;
  gateway: 'razorpay';
  gatewayOrderId: string;
  gatewayPaymentId?: string;
  amount: number;
  currency: string;
  status: 'created' | 'authorized' | 'captured' | 'failed' | 'refunded';
  receipt: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
  commission: OrganizerCommission | null;
}

interface OrganizerPaymentsApiResponse {
  success: boolean;
  data: {
    payments: OrganizerPayment[];
  };
}

export const createPaymentOrder = async (
  bookingId: string,
): Promise<CreatePaymentOrderResponse> => {
  const response = await api.post<CreateOrderApiResponse>(
    '/payments/create-order',
    { bookingId },
  );

  return response.data.data;
};

export const verifyPayment = async (
  payload: VerifyPaymentPayload,
): Promise<VerifyPaymentResponse> => {
  const response = await api.post<VerifyPaymentApiResponse>(
    '/payments/verify',
    payload,
  );

  return response.data.data;
};

export const getMyOrganizerPayments = async (): Promise<OrganizerPayment[]> => {
  const response = await api.get<OrganizerPaymentsApiResponse>(
    '/payments/organizer',
  );

  return response.data.data.payments ?? [];
};
