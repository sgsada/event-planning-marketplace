
import api from './api';

export type BookingStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'payment-failed';

export interface CustomerBooking {
  _id: string;
  quotationId: string;
  enquiryId: string;
  customerId: string;
  organizerId: string;
  eventId: string;
  organizerServiceId: string;
  amount: number;
  currency: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
}

export type OrganizerBooking = CustomerBooking;

interface BookingsResponse {
  success: boolean;
  message?: string;
  data: {
    bookings: CustomerBooking[];
  };
}

interface BookingResponse {
  success: boolean;
  message: string;
  data: CustomerBooking;
}

export const createBooking = async (
  quotationId: string,
): Promise<CustomerBooking> => {
  const response = await api.post<BookingResponse>(
    '/bookings',
    { quotationId },
  );

  return response.data.data;
};

export const getMyCustomerBookings = async (): Promise<CustomerBooking[]> => {
  const response = await api.get<BookingsResponse>('/bookings/customer');
  return response.data.data.bookings;
};

export const getMyOrganizerBookings = async (): Promise<OrganizerBooking[]> => {
  const response = await api.get<BookingsResponse>('/bookings/organizer');
  return response.data.data.bookings;
};
