
import api from './api';

export interface CreateDirectBookingPayload {
  customizationId: string;
  eventId: string;
}

export type DirectBookingStatus =
  | 'pending-payment'
  | 'confirmed'
  | 'in-progress'
  | 'completed'
  | 'cancelled'
  | 'payment-failed';

export type DirectPaymentStatus =
  | 'created'
  | 'authorized'
  | 'captured'
  | 'failed'
  | 'refunded'
  | 'not-created';

export interface DirectBooking {
  _id: string;
  customerId: string;
  organizerId: string;
  eventId: string | { _id: string };
  galleryPackageId: string;
  customizationId: string;
  amount: number;
  currency: string;
  status: DirectBookingStatus;
  createdAt: string;
  updatedAt: string;
}

export interface DirectBookingResult {
  booking: DirectBooking;
  alreadyBooked: boolean;
  alreadyPaid: boolean;
  paymentStatus: DirectPaymentStatus;
  message: string;
}

interface DirectBookingResponse {
  success: boolean;
  message: string;
  data: {
    booking: DirectBookingResult;
  };
}

const unwrap = (value: unknown): unknown => {
  let result = value;

  for (let i = 0; i < 5; i += 1) {
    if (
      result &&
      typeof result === 'object' &&
      'data' in result
    ) {
      result = (result as { data: unknown }).data;
    } else {
      break;
    }
  }

  return result;
};

// Create or retrieve an existing direct booking.
export const createDirectBooking = async (
  payload: CreateDirectBookingPayload,
): Promise<DirectBookingResult> => {
  const response = await api.post<DirectBookingResponse>(
    '/bookings/direct',
    payload,
  );

  const result = unwrap(response) as {
    booking?: DirectBookingResult;
  };

  if (!result?.booking?.booking?._id) {
    throw new Error('The booking could not be created.');
  }

  return result.booking;
};

// Get customer bookings.
export const getMyCustomerBookings = async (): Promise<
  DirectBooking[]
> => {
  const response = await api.get('/bookings/customer');
  const result = unwrap(response);

  if (Array.isArray(result)) {
    return result as DirectBooking[];
  }

  if (
    result &&
    typeof result === 'object' &&
    'bookings' in result &&
    Array.isArray((result as { bookings: unknown }).bookings)
  ) {
    return (result as { bookings: DirectBooking[] }).bookings;
  }

  return [];
};

// Cancel a booking.
export const cancelDirectBooking = async (
  bookingId: string,
): Promise<void> => {
  await api.patch(`/bookings/${bookingId}/cancel`);
};
