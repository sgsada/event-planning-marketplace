
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  CircularProgress,
  Typography,
} from '@mui/material';

import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import {
  getPublicGalleryByTheme,
  type OrganizerGalleryItem,
} from '../../services/organizer-gallery.service';

function CustomerThemeGalleryPage() {
  const { theme } = useParams<{ theme: string }>();
  const navigate = useNavigate();

  const [gallery, setGallery] = useState<OrganizerGalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadGallery = async () => {
      if (!theme) {
        setError('Birthday theme not found');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const result = await getPublicGalleryByTheme(theme);

        setGallery(result);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load birthday theme gallery',
        );
      } finally {
        setLoading(false);
      }
    };

    void loadGallery();
  }, [theme]);

  const formatThemeName = (value: string) =>
    value
      .split(/[\s-]+/)
      .map((word) =>
        word.charAt(0).toUpperCase() + word.slice(1),
      )
      .join(' ');

  const getOrganizerName = (item: OrganizerGalleryItem) => {
    if (typeof item.organizerId === 'object') {
      return (
        item.organizerId.businessName ||
        item.organizerId.name ||
        'Event Organizer'
      );
    }

    return 'Event Organizer';
  };

  return (
    <Box sx={{ p: { xs: 1, sm: 2, md: 3 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate('/customer/themes')}
        sx={{ mb: 2 }}
      >
        Back to Birthday Themes
      </Button>

      <Typography
        component="h1"
        variant="h4"
        sx={{ fontWeight: 700, mb: 1 }}
      >
        {theme ? formatThemeName(theme) : 'Birthday'} Gallery
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Explore birthday decoration photos and videos shared by our event
        organisers.
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : gallery.length === 0 && !error ? (
        <Card variant="outlined">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              No photos available yet
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              There are currently no active photos or videos for this
              birthday theme. Please check again later.
            </Typography>

            <Button
              variant="contained"
              sx={{ mt: 3 }}
              onClick={() => navigate('/customer/themes')}
            >
              Explore Other Themes
            </Button>
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              md: 'repeat(3, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 3,
          }}
        >
          {gallery.map((item) => (
            <Card
              key={item._id}
              variant="outlined"
              sx={{
                borderRadius: 2,
                overflow: 'hidden',
              }}
            >
              {item.mediaType === 'video' ? (
                <Box
                  component="video"
                  src={item.mediaUrl}
                  poster={item.thumbnailUrl}
                  controls
                  preload="metadata"
                  sx={{
                    width: '100%',
                    height: 220,
                    objectFit: 'cover',
                    display: 'block',
                    bgcolor: 'black',
                  }}
                />
              ) : (
                <CardMedia
                  component="img"
                  image={item.mediaUrl}
                  alt={item.title}
                  sx={{
                    height: 220,
                    objectFit: 'cover',
                  }}
                />
              )}

              <CardContent>
                <Typography
                  variant="h6"
                  sx={{
                    fontWeight: 600,
                    overflowWrap: 'anywhere',
                  }}
                >
                  {item.title}
                </Typography>

                {item.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 1 }}
                  >
                    {item.description}
                  </Typography>
                )}

                <Typography
                  variant="body2"
                  color="primary"
                  sx={{ mt: 2, fontWeight: 600 }}
                >
                  Uploaded by: {getOrganizerName(item)}
                </Typography>

                <Typography
                  variant="caption"
                  color="text.secondary"
                >
                  {item.mediaType === 'video' ? 'Video' : 'Photo'}
                </Typography>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default CustomerThemeGalleryPage;
