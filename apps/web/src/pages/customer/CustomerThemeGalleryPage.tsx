
import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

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
import FavoriteIcon from '@mui/icons-material/Favorite';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';

import {
  addToShortlist,
  getMyShortlist,
  getPublicGalleryByTheme,
  removeFromShortlist,
  type OrganizerGalleryItem,
  type CustomerShortlistItem,
} from '../../services/organizer-gallery.service';

import type { EventOccasion } from '../../services/event.service';

interface GalleryNavigationState {
  occasion?: EventOccasion;
  returnTo?: string;
  returnState?: unknown;
}

const occasionLabels: Record<EventOccasion, string> = {
  birthday: 'Birthday',
  wedding: 'Wedding',
  engagement: 'Engagement',
  anniversary: 'Anniversary',
  'baby-shower': 'Baby Shower',
  graduation: 'Graduation',
  'corporate-event': 'Corporate Event',
  other: 'Other Celebration',
};

function CustomerThemeGalleryPage() {
  const { theme } = useParams<{ theme: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState =
    (location.state as GalleryNavigationState | null) ?? null;

  const selectedOccasion: EventOccasion =
    navigationState?.occasion ?? 'birthday';

  const occasionLabel =
    occasionLabels[selectedOccasion] ?? 'Celebration';

  const returnTo = navigationState?.returnTo;
  const returnState = navigationState?.returnState;

  const [gallery, setGallery] = useState<OrganizerGalleryItem[]>([]);
  const [shortlist, setShortlist] = useState<OrganizerGalleryItem[]>([]);

  const [loading, setLoading] = useState(true);
  const [shortlistLoading, setShortlistLoading] = useState(true);

  const [error, setError] = useState('');
  const [shortlistError, setShortlistError] = useState('');

  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [updatingIds, setUpdatingIds] = useState<string[]>([]);

  const [showShortlistOnly, setShowShortlistOnly] = useState(false);

  const formatThemeName = (value: string) =>
    value
      .split(/[\s-]+/)
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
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

  const loadShortlist = async () => {
    try {
      setShortlistLoading(true);
      setShortlistError('');

      const result: CustomerShortlistItem[] = await getMyShortlist();

      const validItems = result
        .map((entry) => entry.galleryItemId)
        .filter(
          (item): item is OrganizerGalleryItem =>
            typeof item === 'object' &&
            item !== null &&
            item.isActive &&
            item.mediaType === 'image',
        );

      setShortlist(validItems);
      setShortlistedIds(validItems.map((item) => item._id));
    } catch (err) {
      setShortlistError(
        err instanceof Error
          ? err.message
          : 'Unable to load your shortlisted photos',
      );
    } finally {
      setShortlistLoading(false);
    }
  };

  useEffect(() => {
    const loadGallery = async () => {
      if (!theme) {
        setError(`${occasionLabel} theme not found`);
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
            : `Unable to load ${occasionLabel.toLowerCase()} theme gallery`,
        );
      } finally {
        setLoading(false);
      }
    };

    void loadGallery();
  }, [theme, occasionLabel]);

  useEffect(() => {
    void loadShortlist();
  }, []);

  const handleBack = () => {
    if (returnTo) {
      navigate(returnTo, {
        state: {
          ...navigationState,
          returnState,
          occasion: selectedOccasion,
        },
      });
    } else {
      navigate('/customer/themes', {
        state: {
          occasion: selectedOccasion,
        },
      });
    }
  };

  const handleShortlist = async (item: OrganizerGalleryItem) => {
    if (updatingIds.includes(item._id)) {
      return;
    }

    const isAlreadyShortlisted = shortlistedIds.includes(item._id);

    setUpdatingIds((current) => [...current, item._id]);
    setShortlistError('');

    try {
      if (isAlreadyShortlisted) {
        await removeFromShortlist(item._id);

        setShortlistedIds((current) =>
          current.filter((id) => id !== item._id),
        );

        setShortlist((current) =>
          current.filter((photo) => photo._id !== item._id),
        );
      } else {
        await addToShortlist(item._id);

        setShortlistedIds((current) =>
          current.includes(item._id)
            ? current
            : [...current, item._id],
        );

        setShortlist((current) =>
          current.some((photo) => photo._id === item._id)
            ? current
            : [item, ...current],
        );
      }
    } catch (err) {
      setShortlistError(
        err instanceof Error
          ? err.message
          : 'Unable to update your shortlist',
      );
    } finally {
      setUpdatingIds((current) =>
        current.filter((id) => id !== item._id),
      );
    }
  };

  const handleSelectPhoto = (item: OrganizerGalleryItem) => {
    if (item.mediaType !== 'image') {
      return;
    }

    navigate(returnTo || '/customer/my-events', {
      state: {
        selectedThemePhoto: {
          _id: item._id,
          title: item.title,
          mediaUrl: item.mediaUrl,
          theme: item.theme || theme || '',
        },
        returnState,
        occasion: selectedOccasion,
      },
    });
  };

  const visibleGallery = showShortlistOnly ? shortlist : gallery;

  return (
    <Box sx={{ width: '100%', p: { xs: 1, sm: 2, md: 3 } }}>
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={handleBack}
        sx={{ mb: 2, color: '#92245f' }}
      >
        Back
      </Button>

      {/* Gallery Heading */}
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
          {occasionLabel} Inspiration
        </Typography>

        <Typography
          component="h1"
          variant="h4"
          sx={{ fontWeight: 800, mb: 1 }}
        >
          {showShortlistOnly
            ? 'My Shortlisted Photos'
            : `${theme ? formatThemeName(theme) : occasionLabel} Gallery`}
        </Typography>

        <Typography sx={{ color: 'rgba(255,255,255,0.9)' }}>
          {showShortlistOnly
            ? `All your saved ${occasionLabel.toLowerCase()} decoration photos across every theme.`
            : `Explore ${occasionLabel.toLowerCase()} decoration photos and videos shared by our event organisers. Shortlist your favourite photos and select one for your event.`}
        </Typography>
      </Box>

      {/* Shortlist Controls */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Typography variant="body2" color="text.secondary">
          Shortlisted photos:{' '}
          <strong>
            {shortlistLoading ? 'Loading...' : shortlistedIds.length}
          </strong>
        </Typography>

        <Button
          variant={showShortlistOnly ? 'contained' : 'outlined'}
          startIcon={<FavoriteIcon />}
          onClick={() => setShowShortlistOnly((current) => !current)}
          disabled={shortlistLoading}
        >
          {showShortlistOnly ? 'Show Current Theme' : 'Show My Shortlist'}
        </Button>
      </Box>

      {error && !showShortlistOnly && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {shortlistError && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {shortlistError}
        </Alert>
      )}

      {(showShortlistOnly ? shortlistLoading : loading) ? (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 8,
          }}
        >
          <CircularProgress />
        </Box>
      ) : visibleGallery.length === 0 ? (
        <Card variant="outlined">
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {showShortlistOnly
                ? 'No shortlisted photos yet'
                : 'No photos available yet'}
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              {showShortlistOnly
                ? `Browse ${occasionLabel.toLowerCase()} themes and shortlist photos to see them here.`
                : `There are currently no active photos or videos for this ${occasionLabel.toLowerCase()} theme.`}
            </Typography>

            {showShortlistOnly && (
              <Button
                variant="contained"
                sx={{ mt: 3 }}
                onClick={() => setShowShortlistOnly(false)}
              >
                Browse Current Theme
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              md: 'repeat(3, minmax(0, 1fr))',
              lg: 'repeat(4, minmax(0, 1fr))',
            },
            gap: 3,
          }}
        >
          {visibleGallery.map((item) => {
            const isImage = item.mediaType === 'image';
            const isShortlisted = shortlistedIds.includes(item._id);
            const isUpdating = updatingIds.includes(item._id);

            return (
              <Card
                key={item._id}
                variant="outlined"
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                }}
              >
                {isImage ? (
                  <CardMedia
                    component="img"
                    image={item.mediaUrl}
                    alt={item.title}
                    sx={{
                      height: 220,
                      objectFit: 'cover',
                    }}
                  />
                ) : (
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

                  {showShortlistOnly && item.theme && (
                    <Typography
                      variant="body2"
                      color="primary"
                      sx={{ mt: 1, fontWeight: 600 }}
                    >
                      Theme: {formatThemeName(item.theme)}
                    </Typography>
                  )}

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
                    {isImage ? 'Photo' : 'Video'}
                  </Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 1,
                      mt: 2,
                    }}
                  >
                    <Button
                      variant="outlined"
                      color={isShortlisted ? 'secondary' : 'primary'}
                      startIcon={
                        isShortlisted ? (
                          <FavoriteIcon />
                        ) : (
                          <FavoriteBorderIcon />
                        )
                      }
                      onClick={() => void handleShortlist(item)}
                      disabled={isUpdating || shortlistLoading}
                      fullWidth
                    >
                      {isUpdating
                        ? 'Updating...'
                        : isShortlisted
                          ? 'Remove from Shortlist'
                          : 'Shortlist'}
                    </Button>

                    <Button
                      variant="contained"
                      onClick={() => handleSelectPhoto(item)}
                      disabled={!isImage}
                      fullWidth
                    >
                      Select This Photo
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

export default CustomerThemeGalleryPage;
