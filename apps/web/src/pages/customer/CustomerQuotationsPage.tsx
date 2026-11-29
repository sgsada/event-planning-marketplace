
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
  acceptQuotation,
  rejectQuotation,
  getMyCustomerQuotations,
  type CustomerQuotation,
} from '../../services/quotation.service';

import {
  createBooking,
  getMyCustomerBookings,
  type CustomerBooking,
} from '../../services/booking.service';

function getErrorMessage(error: unknown, fallback: string): string {
  if (
    typeof error === 'object' &&
    error !== null &&
    'response' in error
  ) {
    const response = error.response;

    if (
      typeof response === 'object' &&
      response !== null &&
      'data' in response
    ) {
      const data = response.data;

      if (
        typeof data === 'object' &&
        data !== null &&
        'message' in data &&
        typeof data.message === 'string'
      ) {
        return data.message;
      }
    }
  }

  return fallback;
}

function CustomerQuotationsPage() {
  const [quotations, setQuotations] = useState<CustomerQuotation[]>([]);
  const [bookings, setBookings] = useState<CustomerBooking[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');

      const [quotationData, bookingData] = await Promise.all([
        getMyCustomerQuotations(),
        getMyCustomerBookings(),
      ]);

      setQuotations(quotationData);
      setBookings(bookingData);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to load your quotations. Please try again.',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadData();
  }, []);

  const handleAccept = async (quotationId: string) => {
    try {
      setProcessingId(quotationId);
      setError('');
      setSuccess('');

      await acceptQuotation(quotationId);

      setSuccess(
        'Quotation accepted! You can now create your booking.',
      );

      await loadData();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to accept this quotation.'),
      );

      // Refresh in case the quotation expired or its status changed.
      await loadData();
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (quotationId: string) => {
    try {
      setProcessingId(quotationId);
      setError('');
      setSuccess('');

      await rejectQuotation(quotationId);

      setSuccess('Quotation rejected successfully.');

      await loadData();
    } catch (err) {
      setError(
        getErrorMessage(err, 'Unable to reject this quotation.'),
      );

      await loadData();
    } finally {
      setProcessingId(null);
    }
  };

  const handleCreateBooking = async (quotationId: string) => {
    try {
      setProcessingId(quotationId);
      setError('');
      setSuccess('');

      const booking = await createBooking(quotationId);

      setBookings((previous) => {
        const alreadyExists = previous.some(
          (item) => item._id === booking._id,
        );

        return alreadyExists ? previous : [...previous, booking];
      });

      setSuccess(
        'Booking created successfully. You can proceed to payment from My Bookings.',
      );
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          'Unable to create your booking. Please try again.',
        ),
      );
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusColor = (
    status: CustomerQuotation['status'],
  ): 'default' | 'success' | 'error' | 'warning' => {
    switch (status) {
      case 'accepted':
        return 'success';
      case 'rejected':
      case 'cancelled':
        return 'error';
      case 'expired':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Only show active quotations.
  // Expired and rejected quotations remain in the database.
  const activeQuotations = quotations.filter((quotation) => {
    if (quotation.status === 'expired' ||
        quotation.status === 'rejected' ||
        quotation.status === 'cancelled') {
      return false;
    }

    // Hide pending quotations whose validity date has passed.
    if (
      quotation.status === 'pending' &&
      new Date(quotation.validUntil).getTime() <= Date.now()
    ) {
      return false;
    }

    return true;
  });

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
        My Quotations
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Review quotations received from birthday event organizers.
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

      {activeQuotations.length === 0 ? (
        <Alert severity="info">
          You don't have any active quotations. Organizers will send
          quotations after reviewing your enquiries.
        </Alert>
      ) : (
        <Stack spacing={3}>
          {activeQuotations.map((quotation) => {
            const existingBooking = bookings.find(
              (booking) => booking.quotationId === quotation._id,
            );

            const isValidPending =
              quotation.status === 'pending' &&
              new Date(quotation.validUntil).getTime() > Date.now();

            return (
              <Card key={quotation._id} variant="outlined">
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
                      {quotation.title}
                    </Typography>

                    <Chip
                      label={quotation.status.toUpperCase()}
                      color={getStatusColor(quotation.status)}
                    />
                  </Stack>

                  <Typography color="text.secondary" sx={{ mb: 2 }}>
                    {quotation.description}
                  </Typography>

                  <Typography sx={{ fontWeight: 600, mb: 1 }}>
                    Quotation Items
                  </Typography>

                  {quotation.items.map((item, index) => (
                    <Box
                      key={index}
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: 2,
                        py: 0.5,
                      }}
                    >
                      <Typography>
                        {item.name} × {item.quantity}
                      </Typography>

                      <Typography sx={{ fontWeight: 500 }}>
                        {quotation.currency}{' '}
                        {item.total.toLocaleString('en-IN')}
                      </Typography>
                    </Box>
                  ))}

                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      borderTop: 1,
                      borderColor: 'divider',
                      mt: 2,
                      pt: 2,
                    }}
                  >
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      Total Amount
                    </Typography>

                    <Typography
                      variant="h6"
                      color="primary"
                      sx={{ fontWeight: 700 }}
                    >
                      {quotation.currency}{' '}
                      {quotation.totalAmount.toLocaleString('en-IN')}
                    </Typography>
                  </Box>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    Valid until:{' '}
                    {new Date(quotation.validUntil).toLocaleDateString('en-IN')}
                  </Typography>

                  {quotation.termsAndConditions && (
                    <Alert severity="info" sx={{ mt: 2 }}>
                      {quotation.termsAndConditions}
                    </Alert>
                  )}

                  {existingBooking && (
                    <Alert severity="success" sx={{ mt: 2 }}>
                      Booking created. Booking status:{' '}
                      {existingBooking.status}
                    </Alert>
                  )}

                  <Stack
                    direction={{ xs: 'column', sm: 'row' }}
                    spacing={2}
                    sx={{ mt: 3 }}
                  >
                    {isValidPending && (
                      <>
                        <Button
                          variant="contained"
                          disabled={processingId !== null}
                          onClick={() => handleAccept(quotation._id)}
                        >
                          Accept Quotation
                        </Button>

                        <Button
                          variant="outlined"
                          color="error"
                          disabled={processingId !== null}
                          onClick={() => handleReject(quotation._id)}
                        >
                          Reject Quotation
                        </Button>
                      </>
                    )}

                    {quotation.status === 'accepted' && !existingBooking && (
                      <Button
                        variant="contained"
                        disabled={processingId !== null}
                        onClick={() => handleCreateBooking(quotation._id)}
                      >
                        Create Booking
                      </Button>
                    )}
                  </Stack>

                  {processingId === quotation._id && (
                    <CircularProgress size={22} sx={{ mt: 2 }} />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}

export default CustomerQuotationsPage;
