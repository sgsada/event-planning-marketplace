
import { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  Typography,
} from '@mui/material';

import {
  getMyOrganizerPayments,
  type OrganizerPayment,
} from '../../services/payment.service';

const formatCurrency = (amount: number, currency = 'INR') =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount / 100);

const formatDate = (date?: string) => {
  if (!date) return '—';

  return new Date(date).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getStatusColor = (
  status: string,
): 'default' | 'success' | 'warning' | 'error' | 'info' => {
  switch (status) {
    case 'captured':
    case 'available':
    case 'paid':
      return 'success';
    case 'created':
    case 'authorized':
    case 'pending':
      return 'warning';
    case 'failed':
    case 'refunded':
    case 'reversed':
      return 'error';
    default:
      return 'default';
  }
};

interface SummaryCardProps {
  title: string;
  amount: number;
  description: string;
}

const SummaryCard = ({
  title,
  amount,
  description,
}: SummaryCardProps) => (
  <Card sx={{ height: '100%', borderRadius: 2 }}>
    <CardContent>
      <Typography component="div" color="text.secondary" variant="body2">
        {title}
      </Typography>

      <Typography
        component="div"
        variant="h5"
        sx={{ fontWeight: 700, mt: 1 }}
      >
        {formatCurrency(amount)}
      </Typography>

      <Typography
        component="div"
        variant="caption"
        color="text.secondary"
        sx={{ mt: 1, display: 'block' }}
      >
        {description}
      </Typography>
    </CardContent>
  </Card>
);

const OrganizerPaymentsPage = () => {
  const [payments, setPayments] = useState<OrganizerPayment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPayments = async () => {
    try {
      setLoading(true);
      setError('');

      const result = await getMyOrganizerPayments();
      setPayments(result);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Unable to load payment history. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPayments();
  }, []);

  const capturedPayments = payments.filter(
    (payment) => payment.status === 'captured',
  );

  const totalGross = capturedPayments.reduce(
    (total, payment) => total + payment.amount,
    0,
  );

  const totalEarnings = capturedPayments.reduce(
    (total, payment) =>
      total + (payment.commission?.organizerAmount ?? 0),
    0,
  );

  const pendingSettlement = capturedPayments.reduce(
    (total, payment) =>
      total +
      (payment.commission?.status === 'pending'
        ? payment.commission.organizerAmount
        : 0),
    0,
  );

  if (loading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: 300,
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      <Box sx={{ mb: 3 }}>
        <Typography component="div" variant="h4" sx={{ fontWeight: 700 }}>
          Payments
        </Typography>

        <Typography component="div" color="text.secondary" sx={{ mt: 1 }}>
          View customer payments, commission deductions, and your earnings.
        </Typography>
      </Box>

      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Chip
              label="Retry"
              clickable
              onClick={() => void loadPayments()}
              size="small"
            />
          }
        >
          {error}
        </Alert>
      )}

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <SummaryCard
            title="Total Gross Payments"
            amount={totalGross}
            description={`${capturedPayments.length} successful payment(s)`}
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <SummaryCard
            title="Your Total Earnings"
            amount={totalEarnings}
            description="After platform commission"
          />
        </Grid>

        <Grid size={{ xs: 12, sm: 6, md: 4 }}>
          <SummaryCard
            title="Pending Settlement"
            amount={pendingSettlement}
            description="Earnings with pending commission status"
          />
        </Grid>
      </Grid>

      <Typography component="div" variant="h5" sx={{ fontWeight: 700, mb: 2 }}>
        Payment History
      </Typography>

      {payments.length === 0 ? (
        <Card sx={{ borderRadius: 2 }}>
          <CardContent sx={{ textAlign: 'center', py: 5 }}>
            <Typography component="div" variant="h6">
              No payments yet
            </Typography>

            <Typography component="div" color="text.secondary" sx={{ mt: 1 }}>
              Customer payments for your bookings will appear here.
            </Typography>
          </CardContent>
        </Card>
      ) : (
        <Stack spacing={2}>
          {payments.map((payment) => (
            <Card key={payment._id} sx={{ borderRadius: 2 }}>
              <CardContent>
                      <Stack
                          component="div"
                          direction={{ xs: 'column', sm: 'row' }}
                          sx={{
                              justifyContent: 'space-between',
                              alignItems: { xs: 'flex-start', sm: 'center' },
                          }}
                          spacing={1}
                      >
                  <Box>
                    <Typography component="div" variant="subtitle1" sx={{ fontWeight: 700 }}>
                      Booking #{payment.bookingId.slice(-8)}
                    </Typography>

                    <Typography component="div" variant="body2" color="text.secondary">
                      Customer: #{payment.customerId.slice(-8)}
                    </Typography>

                    <Typography component="div" variant="caption" color="text.secondary">
                      Created: {formatDate(payment.createdAt)}
                    </Typography>
                  </Box>

                  <Chip
                    label={payment.status.replace('-', ' ')}
                    color={getStatusColor(payment.status)}
                    size="small"
                  />
                </Stack>

                <Divider sx={{ my: 2 }} />

                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Typography component="div" variant="caption" color="text.secondary">
                      Gross Amount
                    </Typography>
                    <Typography component="div" sx={{ fontWeight: 600 }}>
                      {formatCurrency(payment.amount, payment.currency)}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Typography component="div" variant="caption" color="text.secondary">
                      Platform Commission
                    </Typography>
                    <Typography component="div" sx={{ fontWeight: 600 }}>
                      {payment.commission
                        ? formatCurrency(
                            payment.commission.commissionAmount,
                            payment.commission.currency,
                          )
                        : '—'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Typography component="div" variant="caption" color="text.secondary">
                      Your Earnings
                    </Typography>
                    <Typography component="div" sx={{ fontWeight: 600 }}>
                      {payment.commission
                        ? formatCurrency(
                            payment.commission.organizerAmount,
                            payment.commission.currency,
                          )
                        : '—'}
                    </Typography>
                  </Grid>

                  <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Typography component="div" variant="caption" color="text.secondary">
                      Commission Status
                    </Typography>

                    {payment.commission ? (
                      <Chip
                        size="small"
                        label={payment.commission.status}
                        color={getStatusColor(payment.commission.status)}
                      />
                    ) : (
                      <Typography component="div" variant="body2">
                        Not generated yet
                      </Typography>
                    )}
                  </Grid>
                </Grid>

                <Divider sx={{ my: 2 }} />

                <Typography
                  component="div"
                  variant="caption"
                  color="text.secondary"
                >
                  Payment reference:{' '}
                  {payment.gatewayPaymentId || payment.gatewayOrderId}
                </Typography>

                {payment.paidAt && (
                  <Typography
                    component="div"
                    variant="caption"
                    color="text.secondary"
                  >
                    Paid on: {formatDate(payment.paidAt)}
                  </Typography>
                )}
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}
    </Box>
  );
};

export default OrganizerPaymentsPage;
