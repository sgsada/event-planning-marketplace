
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Stack,
  Typography,
} from '@mui/material';

import {
  getMyOrganizerBookings,
  type OrganizerBooking,
  type BookingStatus,
} from '../../services/booking.service';

const formatCurrency = (amount: number, currency: string) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: currency || 'INR',
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date?: string) => {
  if (!date) return 'Not specified';

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return 'Not specified';

  return parsedDate.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusColor = (
  status: BookingStatus,
): 'default' | 'success' | 'warning' | 'error' | 'info' => {
  switch (status) {
    case 'confirmed':
    case 'completed':
      return 'success';

    case 'pending-payment':
      return 'warning';

    case 'in-progress':
      return 'info';

    case 'payment-failed':
    case 'cancelled':
      return 'error';

    default:
      return 'default';
  }
};

const formatStatus = (status: string) =>
  status
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

function OrganizerBookingsPage() {
  const [bookings, setBookings] = useState<OrganizerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadBookings = async () => {
      try {
        setLoading(true);
        setError('');

        const result = await getMyOrganizerBookings();
        setBookings(result);
      } catch {
        setError('Unable to load bookings. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    void loadBookings();
  }, []);

  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography
          component="div"
          variant="h4"
          sx={{ fontWeight: 700, mb: 1 }}
        >
          My Bookings
        </Typography>

        <Typography component="div" sx={{ color: 'text.secondary' }}>
          View and track bookings received from customers.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 5 }}>
          <CircularProgress />
        </Box>
      ) : bookings.length === 0 ? (
        <Card sx={{ borderRadius: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 5 }}>
            <Typography component="div" variant="h6">
              No bookings yet
            </Typography>

            <Typography
              component="div"
              sx={{ color: 'text.secondary', mt: 1 }}
            >
              Customer bookings will appear here after they accept your
              quotation and create a booking.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {bookings.map((booking) => {
            const customer =
              typeof booking.customerId === 'object'
                ? booking.customerId
                : null;

            const event =
              typeof booking.eventId === 'object'
                ? booking.eventId
                : null;

            const service =
              typeof booking.organizerServiceId === 'object'
                ? booking.organizerServiceId
                : null;

            return (
              <Card key={booking._id} sx={{ borderRadius: 3 }}>
                <CardContent>
                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{
                      justifyContent: 'space-between',
                      alignItems: {
                        xs: 'flex-start',
                        sm: 'center',
                      },
                    }}
                  >
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        component="div"
                        variant="h6"
                        sx={{ fontWeight: 700 }}
                      >
                        {event?.birthdayPersonName
                          ? `${event.birthdayPersonName}'s Event`
                          : 'Birthday Event'}
                      </Typography>

                      <Typography
                        component="div"
                        sx={{ color: 'text.secondary', mt: 1 }}
                      >
                        Customer: {customer?.fullName || 'Customer'}
                      </Typography>

                      <Typography
                        component="div"
                        variant="body2"
                        sx={{ color: 'text.secondary' }}
                      >
                        Email: {customer?.email || 'Not available'}
                      </Typography>

                      <Typography
                        component="div"
                        variant="body2"
                        sx={{ color: 'text.secondary' }}
                      >
                        Mobile: {customer?.mobile || 'Not available'}
                      </Typography>

                      <Box sx={{ mt: 2 }}>
                        <Typography component="div" sx={{ fontWeight: 600 }}>
                          Service: {service?.serviceName || 'Service unavailable'}
                        </Typography>

                        <Typography
                          component="div"
                          variant="body2"
                          sx={{ color: 'text.secondary', mt: 0.5 }}
                        >
                          Category: {service?.category || 'Not specified'}
                        </Typography>
                      </Box>

                      <Box sx={{ mt: 2 }}>
                        <Typography component="div" variant="body2">
                          Event date: {formatDate(event?.eventDate)}
                        </Typography>

                        <Typography component="div" variant="body2">
                          Theme: {event?.theme || 'Not specified'}
                        </Typography>

                        <Typography component="div" variant="body2">
                          Guests: {event?.guestCount ?? 'Not specified'}
                        </Typography>

                        <Typography component="div" variant="body2">
                          Venue: {event?.venueAddress || 'Not specified'}
                        </Typography>
                      </Box>

                      <Typography
                        component="div"
                        sx={{ mt: 2, fontWeight: 700 }}
                      >
                        Booking amount:{' '}
                        {formatCurrency(booking.amount, booking.currency)}
                      </Typography>

                      <Typography
                        component="div"
                        variant="body2"
                        sx={{ color: 'text.secondary', mt: 0.5 }}
                      >
                        Booking date: {formatDate(booking.createdAt)}
                      </Typography>
                    </Box>

                    <Chip
                      label={formatStatus(booking.status)}
                      color={getStatusColor(booking.status)}
                    />
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

export default OrganizerBookingsPage;
