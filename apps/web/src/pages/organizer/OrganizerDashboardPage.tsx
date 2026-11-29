
import { useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';

import {
  getMyOrganizerEnquiries,
} from '../../services/enquiry.service';

import {
  getMyOrganizerQuotations,
} from '../../services/quotation.service';

import {
  getMyOrganizerBookings,
} from '../../services/booking.service';

import {
  getMyOrganizerServices,
} from '../../services/organizer-service.service';

interface DashboardStats {
  enquiries: number;
  pendingQuotations: number;
  activeBookings: number;
  bookingValue: number;
}

function OrganizerDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    enquiries: 0,
    pendingQuotations: 0,
    activeBookings: 0,
    bookingValue: 0,
  });

  const [serviceCount, setServiceCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [
          enquiries,
          quotations,
          bookings,
          services,
        ] = await Promise.all([
          getMyOrganizerEnquiries(),
          getMyOrganizerQuotations(),
          getMyOrganizerBookings(),
          getMyOrganizerServices(),
        ]);

        const activeBookings = bookings.filter(
          (booking) =>
            booking.status === 'confirmed' ||
            booking.status === 'in-progress',
        );

        const bookingValue = activeBookings.reduce(
          (total, booking) => total + booking.amount,
          0,
        );

        setStats({
          enquiries: enquiries.length,
          pendingQuotations: quotations.filter(
            (quotation) => quotation.status === 'pending',
          ).length,
          activeBookings: activeBookings.length,
          bookingValue,
        });

        setServiceCount(services.length);
      } catch (err) {
        console.error('Organizer dashboard error:', err);
        setError('Unable to load dashboard information. Please refresh.');
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount);

  const dashboardStats = [
    {
      title: 'Total Enquiries',
      value: String(stats.enquiries),
      description: 'Customer enquiries received',
    },
    {
      title: 'Pending Quotations',
      value: String(stats.pendingQuotations),
      description: 'Quotations awaiting response',
    },
    {
      title: 'Active Bookings',
      value: String(stats.activeBookings),
      description: 'Confirmed and ongoing events',
    },
    {
      title: 'Confirmed Booking Value',
      value: formatCurrency(stats.bookingValue),
      description: 'Value of active bookings, before commission',
    },
  ];

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography
        component="h1"
        variant="h4"
        sx={{ fontWeight: 700 }}
        gutterBottom
      >
        Organizer Dashboard
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Welcome to your business workspace. Manage your birthday event
        services and customer enquiries here.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {dashboardStats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card sx={{ borderRadius: 3, height: '100%' }}>
              <CardContent>
                <Typography color="text.secondary" variant="body2">
                  {stat.title}
                </Typography>

                <Typography
                  variant="h4"
                  sx={{ fontWeight: 700, my: 1 }}
                >
                  {stat.value}
                </Typography>

                <Typography color="text.secondary" variant="body2">
                  {stat.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card sx={{ mt: 4, borderRadius: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Your Business Overview
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            You currently have {serviceCount} service(s) listed on the
            marketplace.
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Manage your services, respond to customer enquiries and send
            quotations to grow your business.
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
}

export default OrganizerDashboardPage;
