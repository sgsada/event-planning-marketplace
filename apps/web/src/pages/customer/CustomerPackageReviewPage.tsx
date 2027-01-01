
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';

import {
  getCustomerPackageCustomization,
  type CustomerPackageCustomization,
} from '../../services/organizer-gallery.service';

const formatCurrency = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString('en-IN')}`;

const formatLabel = (value: string) =>
  value
    .split(/[\s-]+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');

function CustomerPackageReviewPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [customization, setCustomization] =
    useState<CustomerPackageCustomization | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCustomization = async () => {
      if (!id) {
        setError('Package ID is missing.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const result = await getCustomerPackageCustomization(id);
        setCustomization(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load your customised package.',
        );
      } finally {
        setLoading(false);
      }
    };

    void loadCustomization();
  }, [id]);

  const handleProceedToBooking = () => {
    if (!customization) return;

    navigate('/customer/my-events', {
      state: {
        selectedThemePhoto: {
          _id: customization.galleryPackageId,
          title: customization.title,
          mediaUrl: customization.mediaUrl,
          theme: customization.theme || '',
        },
        selectedThemePackage: {
          _id: customization.galleryPackageId,
          customizationId: customization._id,
          title: customization.title,
          description: customization.description,
          category: customization.category,
          occasion: customization.occasion,
          theme: customization.theme,
          mediaUrl: customization.mediaUrl,
          packagePrice: customization.packagePrice,
          packageItems: customization.packageItems,
          isCustomised: customization.isCustomised,
        },
      },
    });
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error || !customization) {
    return (
      <Box sx={{ p: { xs: 2, md: 4 } }}>
        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(-1)}
          sx={{ mb: 2 }}
        >
          Back
        </Button>

        <Alert severity="error">
          {error || 'Customised package not found.'}
        </Alert>
      </Box>
    );
  }

  const includedItems = customization.packageItems.filter(
    (item) => item.isIncluded,
  );

  const optionalItems = customization.packageItems.filter(
    (item) => !item.isIncluded,
  );

  return (
    <Box sx={{ width: '100%', p: { xs: 2, sm: 3, md: 4 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(-1)}
        sx={{ mb: 3, color: '#92245f' }}
      >
        Back
      </Button>

      <Box
        sx={{
          p: { xs: 3, sm: 4 },
          mb: 3,
          borderRadius: 3,
          color: '#fff',
          background:
            'linear-gradient(115deg, #542044 0%, #a52b70 55%, #ed7186 100%)',
        }}
      >
        <Typography
          variant="overline"
          sx={{ fontWeight: 700, letterSpacing: 1.5 }}
        >
          Package Review
        </Typography>

        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 800, mb: 1 }}
        >
          Review Your Package
        </Typography>

        <Typography sx={{ color: 'rgba(255,255,255,0.9)' }}>
          Review your selected services and package total before continuing.
        </Typography>
      </Box>

      <Card variant="outlined" sx={{ borderRadius: 3, mb: 3 }}>
        {customization.mediaUrl && (
          <Box
            component="img"
            src={customization.mediaUrl}
            alt={customization.title}
            sx={{
              width: '100%',
              maxHeight: 360,
              objectFit: 'cover',
              display: 'block',
            }}
          />
        )}

        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h5" sx={{ fontWeight: 800 }}>
            {customization.title}
          </Typography>

          {customization.description && (
            <Typography
              color="text.secondary"
              sx={{ mt: 1, whiteSpace: 'pre-wrap' }}
            >
              {customization.description}
            </Typography>
          )}

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              mt: 2,
            }}
          >
            <Chip label={formatLabel(customization.category)} />
            <Chip
              color="secondary"
              variant="outlined"
              label={formatLabel(customization.occasion)}
            />

            {customization.theme && (
              <Chip
                color="primary"
                variant="outlined"
                label={formatLabel(customization.theme)}
              />
            )}

            <Chip
              color={customization.isCustomised ? 'success' : 'default'}
              label={
                customization.isCustomised
                  ? 'Customised Package'
                  : 'Original Package'
              }
            />
          </Box>
        </CardContent>
      </Card>

      <Card variant="outlined" sx={{ borderRadius: 3, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography variant="h6" sx={{ fontWeight: 800, mb: 2 }}>
            Included Services ({includedItems.length})
          </Typography>

          {includedItems.length === 0 ? (
            <Typography color="text.secondary">
              No included services.
            </Typography>
          ) : (
            includedItems.map((item) => (
              <Box key={item._id || item.sourceItemId || item.serviceId}>
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 2,
                    py: 1.5,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography sx={{ fontWeight: 700 }}>
                      {item.itemName}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {item.quantity} {item.unit} ×{' '}
                      {formatCurrency(item.unitPrice)}
                    </Typography>
                  </Box>

                  <Typography sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>
                    {formatCurrency(item.quantity * item.unitPrice)}
                  </Typography>
                </Box>

                <Divider />
              </Box>
            ))
          )}

          {optionalItems.length > 0 && (
            <>
              <Typography variant="h6" sx={{ fontWeight: 800, mt: 3, mb: 2 }}>
                Not Selected ({optionalItems.length})
              </Typography>

              {optionalItems.map((item) => (
                <Box key={item._id || item.sourceItemId || item.serviceId}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 2,
                      py: 1.5,
                    }}
                  >
                    <Box sx={{ minWidth: 0, flex: 1 }}>
                      <Typography sx={{ fontWeight: 600 }}>
                        {item.itemName}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        {formatCurrency(item.unitPrice)} per {item.unit}
                      </Typography>
                    </Box>

                    <Chip size="small" label="Not included" />
                  </Box>

                  <Divider />
                </Box>
              ))}
            </>
          )}
        </CardContent>
      </Card>

      <Card
        variant="outlined"
        sx={{
          borderRadius: 3,
          borderColor: '#E8B6D0',
          bgcolor: '#FFF8FC',
        }}
      >
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography
            variant="body2"
            sx={{ color: '#7B2D62', fontWeight: 700 }}
          >
            Final Package Price
          </Typography>

          <Typography
            variant="h3"
            sx={{ color: '#A52B70', fontWeight: 800, mt: 1 }}
          >
            {formatCurrency(customization.packagePrice)}
          </Typography>

          <Typography variant="caption" color="text.secondary">
            Based on the services included in your saved package.
          </Typography>

          <Button
            fullWidth
            size="large"
            variant="contained"
            startIcon={<EventAvailableIcon />}
            onClick={handleProceedToBooking}
            sx={{
              mt: 3,
              py: 1.5,
              fontWeight: 700,
              bgcolor: '#A52B70',
              '&:hover': { bgcolor: '#7B2D62' },
            }}
          >
            Proceed to Booking
          </Button>
        </CardContent>
      </Card>
    </Box>
  );
}

export default CustomerPackageReviewPage;
