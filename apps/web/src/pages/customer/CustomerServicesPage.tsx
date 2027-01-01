
import { useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Typography,
} from '@mui/material';

import {
  ShoppingBag,
  Celebration,
  Refresh,
} from '@mui/icons-material';

import {
  getAvailableOrganizerServices,
  type OrganizerService,
} from '../../services/organizer-service.service';

const categoryLabels: Record<string, string> = {
  decoration: 'Decoration',
  catering: 'Catering',
  photography: 'Photography',
  entertainment: 'Entertainment',
  'complete-planning': 'Complete Planning',
};

function CustomerServicesPage() {
  const [services, setServices] = useState<OrganizerService[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const formatCurrency = (amount: number) =>
    `₹${amount.toLocaleString('en-IN')}`;

  const getServicePrice = (service: OrganizerService): number => {
    return Number(service.price || 0);
  };

  const availableServices = useMemo(
    () =>
      services.filter(
        (service) =>
          service.isActive &&
          getServicePrice(service) > 0,
      ),
    [services],
  );

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError('');

      const data = await getAvailableOrganizerServices();
      setServices(data);
    } catch (err) {
      console.error('Failed to fetch services:', err);
      setError('Unable to load services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchServices();
  }, []);

  return (
    <Box sx={{ width: '100%', pb: 5 }}>
      {/* Page heading */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 26, sm: 32 },
              fontWeight: 800,
              color: '#542044',
            }}
          >
            Browse Services
          </Typography>

          <Typography
            sx={{
              mt: 1,
              fontSize: 14,
              color: 'text.secondary',
            }}
          >
            Explore celebration services and their listed prices.
          </Typography>
        </Box>

        <Chip
          icon={<ShoppingBag />}
          label={`${availableServices.length} Available Services`}
          sx={{
            height: 36,
            px: 1,
            fontWeight: 700,
            color: '#92245f',
            backgroundColor: '#fce7f3',
          }}
        />
      </Box>

      {/* Loading */}
      {loading && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 10,
          }}
        >
          <CircularProgress sx={{ color: '#b83280' }} />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<Refresh />}
              onClick={() => void fetchServices()}
            >
              Retry
            </Button>
          }
        >
          {error}
        </Alert>
      )}

      {/* Empty state */}
      {!loading && !error && availableServices.length === 0 && (
        <Card
          elevation={0}
          sx={{
            border: '1px solid #f2dce9',
            borderRadius: 4,
            background:
              'linear-gradient(135deg, #fff8fc, #fff4f1)',
          }}
        >
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Celebration
              sx={{
                fontSize: 54,
                color: '#b83280',
                mb: 2,
              }}
            />

            <Typography
              sx={{
                fontSize: 22,
                fontWeight: 800,
                color: '#542044',
              }}
            >
              Services coming soon
            </Typography>

            <Typography
              sx={{
                mt: 1,
                color: 'text.secondary',
                fontSize: 14,
              }}
            >
              There are currently no active fixed-price services available.
              Please check again later.
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Service catalogue */}
      {!loading && !error && availableServices.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 3,
          }}
        >
          {availableServices.map((service) => (
            <Card
              key={service._id}
              elevation={0}
              sx={{
                height: '100%',
                border: '1px solid #f0dce8',
                borderRadius: 3.5,
                overflow: 'hidden',
                transition: '0.2s',
                '&:hover': {
                  transform: 'translateY(-3px)',
                  boxShadow:
                    '0 12px 30px rgba(100, 35, 75, 0.1)',
                },
              }}
            >
              <Box
                sx={{
                  height: 110,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background:
                    'linear-gradient(120deg, #fce7f3, #ffe4e6, #fff0e8)',
                  color: '#a52b70',
                }}
              >
                <Celebration sx={{ fontSize: 48 }} />
              </Box>

              <CardContent sx={{ p: 2.5 }}>
                <Chip
                  size="small"
                  label={
                    categoryLabels[service.category] ||
                    service.category
                  }
                  sx={{
                    mb: 1.5,
                    fontWeight: 700,
                    color: '#92245f',
                    backgroundColor: '#fce7f3',
                  }}
                />

                <Typography
                  sx={{
                    fontSize: 19,
                    fontWeight: 800,
                    color: '#542044',
                  }}
                >
                  {service.serviceName}
                </Typography>

                <Typography
                  sx={{
                    mt: 2,
                    fontSize: 13,
                    color: 'text.secondary',
                  }}
                >
                  Listed service price
                </Typography>

                <Typography
                  sx={{
                    mt: 0.5,
                    fontSize: 24,
                    fontWeight: 800,
                    color: '#a52b70',
                  }}
                >
                  {formatCurrency(getServicePrice(service))}
                </Typography>

                <Chip
                  size="small"
                  label="Available"
                  color="success"
                  variant="outlined"
                  sx={{ mt: 2 }}
                />
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default CustomerServicesPage;
