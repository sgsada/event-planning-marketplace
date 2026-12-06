
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
} from '@mui/material';

import {
  useLocation,
  useNavigate,
} from 'react-router-dom';

const themes = [
  {
    name: 'Superhero',
    description: 'A fun superhero-themed birthday celebration.',
    emoji: '🦸',
  },
  {
    name: 'Space Adventure',
    description: 'Explore the galaxy with a space-themed party.',
    emoji: '🚀',
  },
  {
    name: 'Princess',
    description: 'A magical princess-themed birthday party.',
    emoji: '👑',
  },
  {
    name: 'Jungle Safari',
    description: 'Celebrate with a wild jungle adventure.',
    emoji: '🦁',
  },
  {
    name: 'Unicorn',
    description: 'A colourful and magical unicorn celebration.',
    emoji: '🦄',
  },
  {
    name: 'Dinosaur',
    description: 'A prehistoric adventure for dinosaur lovers.',
    emoji: '🦖',
  },
  {
    name: 'Cars & Racing',
    description: 'A high-speed racing-themed birthday party.',
    emoji: '🏎️',
  },
  {
    name: 'Under the Sea',
    description: 'An underwater world of fun and imagination.',
    emoji: '🧜',
  },
];

function CustomerThemesPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleViewPhotos = (themeName: string) => {
    navigate(
      `/customer/themes/${encodeURIComponent(themeName)}`,
      {
        state: location.state,
      },
    );
  };

  return (
    <Box>
      <Typography
        component="h1"
        variant="h4"
        sx={{ fontWeight: 700 }}
        gutterBottom
      >
        Birthday Themes
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 4 }}>
        Explore our birthday party themes and get inspired for your
        celebration.
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            sm: 'repeat(2, 1fr)',
            md: 'repeat(3, 1fr)',
          },
          gap: 3,
        }}
      >
        {themes.map((theme) => (
          <Card
            key={theme.name}
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              transition: '0.2s',
              '&:hover': {
                transform: 'translateY(-4px)',
                boxShadow: 5,
              },
            }}
          >
            <Box
              sx={{
                height: 180,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: '#F1F5F9',
                fontSize: 64,
              }}
            >
              {theme.emoji}
            </Box>

            <CardContent>
              <Typography
                component="h2"
                variant="h6"
                sx={{ fontWeight: 700 }}
              >
                {theme.name}
              </Typography>

              <Typography color="text.secondary" sx={{ mt: 1 }}>
                {theme.description}
              </Typography>

              <Button
                fullWidth
                variant="contained"
                sx={{ mt: 2 }}
                onClick={() => handleViewPhotos(theme.name)}
              >
                View Photos
              </Button>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Box>
  );
}

export default CustomerThemesPage;
