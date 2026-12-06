
import api from './api';

export type BookingStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'payment-failed';

export interface BookingCustomer {
  _id: string;
  fullName: string;
  email: string;
  mobile?: string;
}

export interface BookingEvent {
  _id: string;
  birthdayPersonName?: string;
  age?: number;
  eventDate?: string;
  theme?: string;
  guestCount?: number;
  venueAddress?: string;
}

export interface BookingOrganizerService {
  _id: string;
  serviceName: string;
  category: string;
}

export interface BookingQuotation {
  _id: string;
  status: string;
  totalAmount?: number;
}

export interface CustomerBooking {
  _id: string;
  quotationId: BookingQuotation | string;
  enquiryId?: string;
  customerId: BookingCustomer | string;
  organizerId: BookingCustomer | string;
  eventId: BookingEvent | string;
  organizerServiceId: BookingOrganizerService | string;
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
  data: {
    booking: CustomerBooking;
  };
}

export const createBooking = async (
  quotationId: string,
): Promise<CustomerBooking> => {
  const response = await api.post<BookingResponse>(
    '/bookings',
    { quotationId },
  );

  return response.data.data.booking;
};

export const getMyCustomerBookings = async (): Promise<CustomerBooking[]> => {
  const response = await api.get<BookingsResponse>('/bookings/customer');
  return response.data.data.bookings || [];
};

export const getMyOrganizerBookings = async (): Promise<OrganizerBooking[]> => {
  const response = await api.get<BookingsResponse>('/bookings/organizer');
  return response.data.data.bookings || [];
};
