
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';

import {
  getMyCustomerBookings,
  type CustomerBooking,
} from '../../services/booking.service';

import {
  createPaymentOrder,
  verifyPayment,
} from '../../services/payment.service';

interface RazorpayResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  handler: (response: RazorpayResponse) => void | Promise<void>;
  modal?: {
    ondismiss?: () => void;
  };
  theme?: {
    color: string;
  };
}

interface RazorpayInstance {
  open: () => void;
}

type RazorpayConstructor = new (
  options: RazorpayOptions,
) => RazorpayInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;

    script.onload = () => resolve(Boolean(window.Razorpay));
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadBookings = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getMyCustomerBookings();
      setBookings(data);
    } catch {
      setError('Unable to load your bookings. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadBookings();
  }, []);

  const handlePayment = async (booking: CustomerBooking) => {
    try {
      setProcessingId(booking._id);
      setError('');
      setSuccess('');

      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error('Unable to load Razorpay Checkout.');
      }

      const order = await createPaymentOrder(booking._id);

      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'Birthday Event Marketplace',
        description: 'Birthday event booking payment',
        order_id: order.orderId,

        handler: async (response) => {
          try {
            setError('');

            await verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            await loadBookings();
            setSuccess('Payment verified successfully! Your booking is confirmed.');
          } catch {
            setError(
              'Payment verification could not be completed. Please check your booking status before trying again.',
            );
          } finally {
            setProcessingId(null);
          }
        },

        modal: {
          ondismiss: () => {
            setProcessingId(null);
          },
        },

        theme: {
          color: '#1976d2',
        },
      });

      checkout.open();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to start payment. Please try again.',
      );
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
        My Bookings
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        View your birthday event bookings and complete pending payments.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      )}

      {bookings.length === 0 ? (
        <Alert severity="info">
          You don't have any bookings yet. Accept a quotation and create a
          booking to see it here.
        </Alert>
      ) : (
        <Stack spacing={3}>
          {bookings.map((booking) => (
            <Card key={booking._id} variant="outlined">
              <CardContent>
                <Stack
                  direction={{ xs: 'column', sm: 'row' }}
                  spacing={2}
                  sx={{
                    justifyContent: 'space-between',
                    alignItems: { sm: 'center' },
                    mb: 2,
                  }}
                >
                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    Booking #{booking._id.slice(-8).toUpperCase()}
                  </Typography>

                  <Chip
                    label={booking.status.toUpperCase().replace('-', ' ')}
                    color={
                      booking.status === 'confirmed' ||
                      booking.status === 'completed'
                        ? 'success'
                        : booking.status === 'cancelled' ||
                            booking.status === 'payment-failed'
                          ? 'error'
                          : 'warning'
                    }
                  />
                </Stack>

                <Typography color="text.secondary" sx={{ mb: 1 }}>
                  Booking date:{' '}
                  {new Date(booking.createdAt).toLocaleDateString('en-IN')}
                </Typography>

                <Typography variant="h6" sx={{ fontWeight: 700, mb: 2 }}>
                  Amount: {booking.currency}{' '}
                  {booking.amount.toLocaleString('en-IN')}
                </Typography>

                {booking.status === 'pending-payment' && (
                  <Button
                    variant="contained"
                    disabled={processingId === booking._id}
                    onClick={() => handlePayment(booking)}
                  >
                    {processingId === booking._id ? (
                      <CircularProgress size={22} color="inherit" />
                    ) : (
                      'Pay Now'
                    )}
                  </Button>
                )}

                {booking.status === 'confirmed' && (
                  <Alert severity="success">
                    Payment completed and booking confirmed.
                  </Alert>
                )}

                {booking.status === 'payment-failed' && (
                  <Alert severity="error">
                    Payment failed. Please contact support before retrying.
                  </Alert>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
}

export default CustomerBookingsPage;
