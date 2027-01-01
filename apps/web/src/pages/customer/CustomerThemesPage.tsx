
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Typography,
} from '@mui/material';

import {
  Celebration,
  ArrowForward,
  CheckCircle,
} from '@mui/icons-material';

import {
  useLocation,
  useNavigate,
} from 'react-router-dom';

import type { EventOccasion } from '../../services/event.service';

interface Theme {
  name: string;
  description: string;
  emoji: string;
}

interface OccasionOption {
  value: EventOccasion;
  label: string;
  description: string;
  emoji: string;
  themes: Theme[];
}

interface ThemesNavigationState {
  occasion?: EventOccasion;
  returnTo?: string;
  returnState?: unknown;
}

const occasionOptions: OccasionOption[] = [
  {
    value: 'birthday',
    label: 'Birthday',
    description: 'Make birthdays extra special with beautiful decoration ideas.',
    emoji: '🎂',
    themes: [
      { name: 'Superhero', description: 'A fun superhero-themed birthday celebration.', emoji: '🦸' },
      { name: 'Space Adventure', description: 'Explore the galaxy with a space-themed party.', emoji: '🚀' },
      { name: 'Princess', description: 'A magical princess-themed birthday party.', emoji: '👑' },
      { name: 'Jungle Safari', description: 'Celebrate with a wild jungle adventure.', emoji: '🦁' },
      { name: 'Unicorn', description: 'A colourful and magical unicorn celebration.', emoji: '🦄' },
      { name: 'Dinosaur', description: 'A prehistoric adventure for dinosaur lovers.', emoji: '🦖' },
      { name: 'Cars & Racing', description: 'A high-speed racing-themed birthday party.', emoji: '🏎️' },
      { name: 'Under the Sea', description: 'An underwater world of fun and imagination.', emoji: '🧜' },
    ],
  },
  {
    value: 'wedding',
    label: 'Wedding',
    description: 'Discover beautiful decoration ideas for your dream wedding.',
    emoji: '💍',
    themes: [
      { name: 'Royal Wedding', description: 'Elegant royal-style wedding decorations.', emoji: '👑' },
      { name: 'Floral Wedding', description: 'Romantic floral arrangements and decorations.', emoji: '🌸' },
      { name: 'Garden Wedding', description: 'A beautiful outdoor garden celebration.', emoji: '🌿' },
      { name: 'Traditional Wedding', description: 'Classic traditional wedding decorations.', emoji: '🪷' },
      { name: 'Luxury Wedding', description: 'Sophisticated and luxurious wedding styling.', emoji: '✨' },
      { name: 'Beach Wedding', description: 'A romantic seaside wedding atmosphere.', emoji: '🏖️' },
    ],
  },
  {
    value: 'engagement',
    label: 'Engagement',
    description: 'Find elegant ideas for celebrating your special promise.',
    emoji: '💖',
    themes: [
      { name: 'Romantic Floral', description: 'Soft flowers and romantic decoration.', emoji: '🌹' },
      { name: 'Ring Ceremony', description: 'Beautiful styling for your ring ceremony.', emoji: '💍' },
      { name: 'Elegant Gold', description: 'Gold accents and luxurious decoration.', emoji: '✨' },
      { name: 'Garden Romance', description: 'An intimate garden engagement celebration.', emoji: '🌷' },
      { name: 'Pastel Dreams', description: 'Soft pastel colours and dreamy styling.', emoji: '🩷' },
    ],
  },
  {
    value: 'anniversary',
    label: 'Anniversary',
    description: 'Celebrate your journey together with memorable decorations.',
    emoji: '❤️',
    themes: [
      { name: 'Romantic Red', description: 'Romantic red roses and candlelight styling.', emoji: '🌹' },
      { name: 'Golden Memories', description: 'Elegant gold anniversary decorations.', emoji: '🥂' },
      { name: 'Candlelight Dinner', description: 'An intimate candlelight celebration.', emoji: '🕯️' },
      { name: 'Floral Romance', description: 'Beautiful floral anniversary arrangements.', emoji: '💐' },
      { name: 'Love Story', description: 'A personalised celebration of your journey.', emoji: '💕' },
    ],
  },
  {
    value: 'baby-shower',
    label: 'Baby Shower',
    description: 'Explore adorable decorations for welcoming your little one.',
    emoji: '👶',
    themes: [
      { name: 'Twinkle Twinkle', description: 'Dreamy stars and moon decorations.', emoji: '⭐' },
      { name: 'Little Prince', description: 'A charming blue royal baby shower.', emoji: '🤴' },
      { name: 'Little Princess', description: 'Soft pink and princess-inspired styling.', emoji: '👸' },
      { name: 'Woodland Animals', description: 'Cute woodland animal decorations.', emoji: '🧸' },
      { name: 'Cloud Nine', description: 'Clouds, balloons and soft pastel colours.', emoji: '☁️' },
      { name: 'Safari Baby', description: 'Adorable jungle and safari decorations.', emoji: '🦒' },
    ],
  },
  {
    value: 'graduation',
    label: 'Graduation',
    description: 'Celebrate achievements with stylish graduation decorations.',
    emoji: '🎓',
    themes: [
      { name: 'Black & Gold', description: 'Classic black and gold graduation styling.', emoji: '🏆' },
      { name: 'Academic Excellence', description: 'A sophisticated academic celebration.', emoji: '📚' },
      { name: 'Future Starts Here', description: 'Modern decorations for new beginnings.', emoji: '🚀' },
      { name: 'Photo Memories', description: 'A personalised photo display celebration.', emoji: '📸' },
      { name: 'Congratulations', description: 'Colourful and cheerful graduation styling.', emoji: '🎉' },
    ],
  },
  {
    value: 'corporate-event',
    label: 'Corporate Event',
    description: 'Find professional decoration ideas for business celebrations.',
    emoji: '🏢',
    themes: [
      { name: 'Corporate Gala', description: 'Elegant styling for formal corporate events.', emoji: '🥂' },
      { name: 'Product Launch', description: 'Modern branding-focused event decorations.', emoji: '🚀' },
      { name: 'Annual Celebration', description: 'Festive styling for company celebrations.', emoji: '🎊' },
      { name: 'Award Ceremony', description: 'Premium decorations for recognition events.', emoji: '🏆' },
      { name: 'Conference', description: 'Professional event and conference styling.', emoji: '🎤' },
    ],
  },
  {
    value: 'other',
    label: 'Other Celebration',
    description: 'Explore inspiration for all your other special occasions.',
    emoji: '🎉',
    themes: [
      { name: 'Festive Celebration', description: 'Colourful decorations for festive occasions.', emoji: '🎊' },
      { name: 'Surprise Party', description: 'Creative ideas for unforgettable surprises.', emoji: '🎁' },
      { name: 'Welcome Party', description: 'Warm and welcoming celebration decorations.', emoji: '🎈' },
      { name: 'Farewell Party', description: 'Memorable styling for farewell celebrations.', emoji: '🌟' },
      { name: 'Custom Theme', description: 'Create a celebration around your own idea.', emoji: '🎨' },
    ],
  },
];

function CustomerThemesPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationState =
    (location.state as ThemesNavigationState | null) ?? null;

  const selectedOccasion: EventOccasion =
    navigationState?.occasion ?? 'birthday';

  const currentOccasion =
    occasionOptions.find(
      (occasion) => occasion.value === selectedOccasion,
    ) ?? occasionOptions[0];

  const handleSelectOccasion = (occasion: EventOccasion) => {
    navigate(location.pathname, {
      replace: true,
      state: {
        ...navigationState,
        occasion,
      },
    });
  };

  const handleViewPhotos = (themeName: string) => {
    navigate(
      `/customer/themes/${encodeURIComponent(themeName)}`,
      {
        state: {
          ...navigationState,
          occasion: currentOccasion.value,
        },
      },
    );
  };

  const handleBackToEventForm = () => {
    navigate('/customer/my-events', {
      state: {
        openCreateEvent: true,
        occasion: currentOccasion.value,
      },
    });
  };

  const hasReturnState = Boolean(navigationState?.returnState);

  return (
    <Box sx={{ width: '100%', pb: 5 }}>

      {/* Hero */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: 3, sm: 4 },
          p: { xs: 3, sm: 5, md: 6 },
          mb: 4,
          color: '#fff',
          background:
            'linear-gradient(115deg, #542044 0%, #8c2865 48%, #ed7186 100%)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: 260,
            height: 260,
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.07)',
            right: -70,
            top: -120,
          }}
        />

        <Box
          sx={{
            position: 'absolute',
            width: 180,
            height: 180,
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.07)',
            right: 130,
            bottom: -130,
          }}
        />

        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 750 }}>
          <Chip
            icon={<Celebration sx={{ color: '#fff !important' }} />}
            label="CREATE YOUR PERFECT CELEBRATION"
            sx={{
              mb: 2.5,
              color: '#fff',
              backgroundColor: 'rgba(255,255,255,0.16)',
              fontWeight: 700,
              letterSpacing: 1,
            }}
          />

          <Typography
            component="h1"
            sx={{
              fontWeight: 800,
              fontSize: { xs: '2rem', sm: '2.7rem', md: '3.2rem' },
              lineHeight: 1.15,
              mb: 2,
            }}
          >
            Find Your Perfect {currentOccasion.label} Theme
          </Typography>

          <Typography
            sx={{
              maxWidth: 650,
              color: 'rgba(255,255,255,0.9)',
              fontSize: { xs: '0.95rem', sm: '1.08rem' },
              lineHeight: 1.8,
            }}
          >
            Explore beautiful decoration ideas, discover inspiring styles
            and choose the perfect look for your special occasion.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              flexWrap: 'wrap',
              mt: 3,
            }}
          >
            <Chip
              label={`${currentOccasion.themes.length} themes to explore`}
              sx={{
                color: '#fff',
                backgroundColor: 'rgba(255,255,255,0.17)',
                fontWeight: 600,
              }}
            />
            <Chip
              label="Made for your celebration"
              sx={{
                color: '#fff',
                backgroundColor: 'rgba(255,255,255,0.17)',
                fontWeight: 600,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Occasion Selection */}
      <Box sx={{ mb: 5 }}>
        <Box sx={{ mb: 2.5 }}>
          <Typography
            component="h2"
            variant="h5"
            sx={{ fontWeight: 800, color: '#542044' }}
          >
            Choose Your Occasion
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            Select an occasion to discover decoration themes designed for it.
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: 'repeat(2, minmax(0, 1fr))',
              sm: 'repeat(3, minmax(0, 1fr))',
              md: 'repeat(4, minmax(0, 1fr))',
            },
            gap: { xs: 1.5, sm: 2 },
          }}
        >
          {occasionOptions.map((occasion) => {
            const active =
              occasion.value === currentOccasion.value;

            return (
              <Card
                key={occasion.value}
                elevation={0}
                onClick={() => handleSelectOccasion(occasion.value)}
                sx={{
                  cursor: 'pointer',
                  position: 'relative',
                  borderRadius: 3,
                  border: active
                    ? '2px solid #b83280'
                    : '1px solid #f0dce8',
                  background: active ? '#fff1f8' : '#fff',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: '#c44b91',
                    transform: 'translateY(-3px)',
                    boxShadow: '0 8px 22px rgba(100,35,75,0.09)',
                  },
                }}
              >
                <CardContent
                  sx={{
                    textAlign: 'center',
                    py: { xs: 2, sm: 2.5 },
                    px: 1,
                    '&:last-child': { pb: { xs: 2, sm: 2.5 } },
                  }}
                >
                  {active && (
                    <CheckCircle
                      sx={{
                        position: 'absolute',
                        top: 9,
                        right: 9,
                        fontSize: 19,
                        color: '#a52b70',
                      }}
                    />
                  )}

                  <Typography
                    sx={{ fontSize: { xs: 30, sm: 36 }, mb: 1 }}
                  >
                    {occasion.emoji}
                  </Typography>

                  <Typography
                    sx={{
                      fontWeight: 700,
                      color: active ? '#92245f' : '#542044',
                      fontSize: { xs: '0.85rem', sm: '0.95rem' },
                    }}
                  >
                    {occasion.label}
                  </Typography>

                  {active && (
                    <Chip
                      size="small"
                      label="Selected"
                      sx={{
                        mt: 1,
                        height: 23,
                        color: '#92245f',
                        backgroundColor: '#fce7f3',
                        fontWeight: 600,
                      }}
                    />
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      </Box>

      {/* Theme Heading */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 2,
          mb: 2.5,
        }}
      >
        <Box>
          <Typography
            component="h2"
            variant="h5"
            sx={{ fontWeight: 800, color: '#542044' }}
          >
            {currentOccasion.label} Inspiration
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 0.75 }}>
            {currentOccasion.description}
          </Typography>
        </Box>

        <Chip
          label={`${currentOccasion.themes.length} themes`}
          sx={{
            color: '#92245f',
            backgroundColor: '#fce7f3',
            fontWeight: 700,
          }}
        />
      </Box>

      {/* Theme Cards */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, minmax(0, 1fr))',
            lg: 'repeat(3, minmax(0, 1fr))',
          },
          gap: { xs: 2, sm: 2.5, md: 3 },
        }}
      >
        {currentOccasion.themes.map((theme, index) => (
          <Card
            key={theme.name}
            elevation={0}
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              border: '1px solid #f0dce8',
              borderRadius: 3.5,
              overflow: 'hidden',
              backgroundColor: '#fff',
              transition: 'all 0.25s ease',
              '&:hover': {
                transform: 'translateY(-5px)',
                boxShadow: '0 14px 32px rgba(100,35,75,0.11)',
                borderColor: '#e6b8d0',
              },
            }}
          >
            <Box
              sx={{
                height: { xs: 145, sm: 165 },
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                position: 'relative',
                background:
                  index % 3 === 0
                    ? 'linear-gradient(135deg, #fce7f3, #ffe4e6)'
                    : index % 3 === 1
                      ? 'linear-gradient(135deg, #fff0e8, #fce7f3)'
                      : 'linear-gradient(135deg, #ffe4e6, #fff1f8)',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: 115,
                  height: 115,
                  borderRadius: '50%',
                  backgroundColor: 'rgba(255,255,255,0.48)',
                }}
              />

              <Typography
                sx={{
                  position: 'relative',
                  fontSize: { xs: 65, sm: 76 },
                  lineHeight: 1,
                }}
              >
                {theme.emoji}
              </Typography>

              <Chip
                label="Theme"
                size="small"
                sx={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  backgroundColor: 'rgba(255,255,255,0.9)',
                  color: '#92245f',
                  fontWeight: 700,
                }}
              />
            </Box>

            <CardContent
              sx={{
                p: { xs: 2.25, sm: 2.5 },
                display: 'flex',
                flexDirection: 'column',
                flexGrow: 1,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 800,
                  color: '#542044',
                  mb: 1,
                }}
              >
                {theme.name}
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{
                  lineHeight: 1.7,
                  flexGrow: 1,
                  minHeight: 48,
                }}
              >
                {theme.description}
              </Typography>

              <Button
                fullWidth
                variant="contained"
                endIcon={<ArrowForward />}
                onClick={() => handleViewPhotos(theme.name)}
                sx={{
                  mt: 2.5,
                  py: 1.15,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  background:
                    'linear-gradient(110deg, #70245c, #c43d86, #ed7186)',
                  boxShadow: 'none',
                  '&:hover': {
                    background:
                      'linear-gradient(110deg, #5b1b4a, #a92e72, #dc5c78)',
                    boxShadow: '0 5px 14px rgba(174,48,119,0.2)',
                  },
                }}
              >
                View Theme Photos
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>

      {/* Return to Event Form */}
      {hasReturnState && (
        <Box
          sx={{
            mt: 5,
            p: { xs: 2.5, sm: 3 },
            borderRadius: 3,
            background:
              'linear-gradient(110deg, #fff1f8, #fff4f1)',
            border: '1px solid #f0dce8',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Box>
            <Typography
              sx={{ fontWeight: 800, color: '#542044' }}
            >
              Ready to continue planning?
            </Typography>

            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Your event details are ready. Return to your form when you are ready.
            </Typography>
          </Box>

          <Button
            variant="outlined"
            onClick={handleBackToEventForm}
            sx={{
              borderColor: '#bd6b9e',
              color: '#92245f',
              borderRadius: 2.5,
              px: 2.5,
              py: 1,
              textTransform: 'none',
              fontWeight: 700,
              '&:hover': {
                borderColor: '#92245f',
                backgroundColor: '#fff',
              },
            }}
          >
            Back to Event Form
          </Button>
        </Box>
      )}
    </Box>
  );
}

export default CustomerThemesPage;
