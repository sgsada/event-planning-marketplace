
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Grid,
  Typography,
} from '@mui/material';

import {
  Assignment,
  Description,
  EventAvailable,
  Payments,
} from '@mui/icons-material';

import { getMyEnquiries } from '../../services/enquiry.service';
import { getMyCustomerQuotations } from '../../services/quotation.service';
import { getMyCustomerBookings } from '../../services/booking.service';

interface DashboardStats {
  enquiries: number;
  quotations: number;
  bookings: number;
  payments: number;
}

function CustomerDashboardPage() {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats>({
    enquiries: 0,
    quotations: 0,
    bookings: 0,
    payments: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');

        const [enquiries, quotations, bookings] = await Promise.all([
          getMyEnquiries(),
          getMyCustomerQuotations(),
          getMyCustomerBookings(),
        ]);

        const confirmedBookings = bookings.filter(
          (booking) => booking.status === 'confirmed',
        );

        const totalPayments = confirmedBookings.reduce(
          (total, booking) => total + booking.amount,
          0,
        );

        setStats({
          enquiries: enquiries.length,
          quotations: quotations.length,
          bookings: confirmedBookings.length,
          payments: totalPayments,
        });
      } catch (err) {
        console.error('Dashboard loading error:', err);
        setError('Unable to load dashboard information. Please refresh the page.');
      } finally {
        setLoading(false);
      }
    };

    void loadDashboard();
  }, []);

  const dashboardStats = [
    {
      title: 'My Enquiries',
      value: String(stats.enquiries),
      description: 'Total submitted enquiries',
      icon: <Assignment color="primary" fontSize="large" />,
    },
    {
      title: 'Quotations',
      value: String(stats.quotations),
      description: 'Quotations received',
      icon: <Description color="primary" fontSize="large" />,
    },
    {
      title: 'My Bookings',
      value: String(stats.bookings),
      description: 'Confirmed event bookings',
      icon: <EventAvailable color="primary" fontSize="large" />,
    },
    {
      title: 'Payments',
      value: new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 2,
      }).format(stats.payments),
      description: 'Payments from confirmed bookings',
      icon: <Payments color="primary" fontSize="large" />,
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
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Welcome to Your Dashboard!
        </Typography>

        <Typography color="text.secondary">
          Manage your events, enquiries and bookings in one place.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3}>
        {dashboardStats.map((stat) => (
          <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Card elevation={2}>
              <CardContent>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    mb: 2,
                  }}
                >
                  <Typography color="text.secondary">
                    {stat.title}
                  </Typography>

                  {stat.icon}
                </Box>

                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                  {stat.value}
                </Typography>

                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mt: 1 }}
                >
                  {stat.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Card elevation={2} sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            Get Started
          </Typography>

          <Typography color="text.secondary" sx={{ my: 2 }}>
            Ready to plan your next event? Browse available birthday services
            and send an enquiry to an organizer.
          </Typography>

          <Button
            variant="contained"
            onClick={() => navigate('/customer/services')}
          >
            Browse Birthday Services
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}

export default CustomerDashboardPage;
