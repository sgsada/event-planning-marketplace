
import { Box, Button, Card, CardContent, Chip, Container, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

const eventCategories = [
  {
    title: 'Birthdays',
    description: 'Make every birthday special.',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900',
  },
  {
    title: 'Weddings',
    description: 'Celebrate your beautiful beginning.',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=900',
  },
  {
    title: 'Engagements',
    description: 'Create memorable moments.',
    image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=900',
  },
  {
    title: 'Corporate Events',
    description: 'Professional event experiences.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
  },
];

const birthdayServices = [
  {
    title: 'Balloon Decorations',
    description: 'Beautiful balloon arches, backdrops and displays.',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=700',
  },
  {
    title: 'Birthday Setups',
    description: 'Creative birthday themes and complete party setups.',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=700',
  },
  {
    title: 'Tattoo Artists',
    description: 'Fun temporary tattoo experiences for guests.',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700',
  },
  {
    title: 'Event Hosts',
    description: 'Hosts to keep your celebration entertaining.',
    image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=700',
  },
  {
    title: 'DJs and Music',
    description: 'Music and entertainment to keep the party alive.',
    image: 'https://images.unsplash.com/photo-1571266028243-d220c9c3b7e5?w=700',
  },
  {
    title: 'Cartoon Mascots',
    description: 'Character appearances and fun photo moments.',
    image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=700',
  },
];

const venueTypes = [
  {
    title: 'At Home',
    description: 'Celebrate with beautiful decorations at home.',
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=700',
  },
  {
    title: 'At a Hall',
    description: 'Transform an event hall into a celebration space.',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=700',
  },
  {
    title: 'Open Place',
    description: 'Enjoy outdoor parties and open-air celebrations.',
    image: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=700',
  },
  {
    title: 'Corporate Venue',
    description: 'Professional balloon decorations and event setups.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=700',
  },
];

const inspirationImages = [
  {
    title: 'Balloon Arch Decoration',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=700',
  },
  {
    title: 'Elegant Birthday Setup',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=700',
  },
  {
    title: 'Outdoor Celebration',
    image: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=700',
  },
  {
    title: 'Beautiful Event Decor',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=700',
  },
];

function ExploreEventsPage() {
  return (
    <Box>
      {/* Hero section */}
      <Box
        sx={{
          minHeight: { xs: 380, md: 480 },
          display: 'flex',
          alignItems: 'center',
          backgroundImage:
            'linear-gradient(90deg, rgba(20,15,35,0.85), rgba(20,15,35,0.25)), url(https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1800)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: '#ffffff',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 650, py: 8 }}>
            <Chip
              label="DISCOVER • CELEBRATE • ENJOY"
              sx={{
                mb: 2,
                color: '#ffffff',
                borderColor: '#ffffff',
                backgroundColor: 'rgba(255,255,255,0.15)',
              }}
              variant="outlined"
            />

            <Typography
              variant="h2"
              component="h1"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '2.3rem', md: '3.5rem' },
                lineHeight: 1.15,
                mb: 2,
              }}
            >
              Explore Events for Every Occasion
            </Typography>

            <Typography
              component="p"
              sx={{
                fontSize: { xs: '1rem', md: '1.2rem' },
                mb: 3,
                color: '#f3f0f7',
              }}
            >
              Discover party ideas, decorations and event services to make your
              special moments unforgettable.
            </Typography>

            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/register"
              sx={{
                backgroundColor: '#e85d9e',
                px: 4,
                py: 1.4,
                '&:hover': { backgroundColor: '#d44889' },
              }}
            >
              Get Started
            </Button>
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {/* Event categories */}
        <Box sx={{ mb: 8 }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, fontWeight: 700, mb: 1 }}
          >
            Find Events for Every Occasion
          </Typography>

          <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
            Whatever you are celebrating, discover ideas for your event.
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {eventCategories.map((event) => (
              <Card
                key={event.title}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  transition: '0.25s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: 5 },
                }}
              >
                <Box
                  component="img"
                  src={event.image}
                  alt={event.title}
                  sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                />
                <CardContent>
                  <Typography component="h3" sx={{ fontSize: '1.2rem', fontWeight: 700, mb: 1 }}>
                    {event.title}
                  </Typography>
                  <Typography component="p" variant="body2" color="text.secondary">
                    {event.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Birthday services */}
        <Box sx={{ mb: 8 }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, fontWeight: 700, mb: 1 }}
          >
            Birthday Party Services
          </Typography>

          <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
            Find everything you need to plan an amazing birthday party.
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
            {birthdayServices.map((service) => (
              <Card
                key={service.title}
                sx={{
                  borderRadius: 3,
                  overflow: 'hidden',
                  transition: '0.25s',
                  '&:hover': { transform: 'translateY(-5px)', boxShadow: 5 },
                }}
              >
                <Box
                  component="img"
                  src={service.image}
                  alt={service.title}
                  sx={{ width: '100%', height: 190, objectFit: 'cover', display: 'block' }}
                />
                <CardContent>
                  <Typography component="h3" sx={{ fontSize: '1.2rem', fontWeight: 700, mb: 1 }}>
                    {service.title}
                  </Typography>
                  <Typography component="p" variant="body2" color="text.secondary">
                    {service.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Venue types */}
        <Box sx={{ mb: 8 }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, fontWeight: 700, mb: 1 }}
          >
            Birthday Decorations by Venue
          </Typography>

          <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
            Choose the perfect decoration setup for your celebration location.
            Corporate venues can also have customised balloon decorations.
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {venueTypes.map((venue) => (
              <Card key={venue.title} sx={{ borderRadius: 3, overflow: 'hidden' }}>
                <Box
                  component="img"
                  src={venue.image}
                  alt={venue.title}
                  sx={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }}
                />
                <CardContent>
                  <Typography component="h3" sx={{ fontSize: '1.2rem', fontWeight: 700, mb: 1 }}>
                    {venue.title}
                  </Typography>
                  <Typography component="p" variant="body2" color="text.secondary">
                    {venue.description}
                  </Typography>
                </CardContent>
              </Card>
            ))}
          </Box>
        </Box>

        {/* Inspiration gallery */}
        <Box sx={{ mb: 8 }}>
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, fontWeight: 700, mb: 1 }}
          >
            Decoration Inspiration Gallery
          </Typography>

          <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
            Get inspired by different celebration styles and decoration ideas.
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
              gap: 2,
            }}
          >
            {inspirationImages.map((item) => (
              <Box
                key={item.title}
                sx={{
                  position: 'relative',
                  overflow: 'hidden',
                  borderRadius: 3,
                  '&:hover img': { transform: 'scale(1.06)' },
                }}
              >
                <Box
                  component="img"
                  src={item.image}
                  alt={item.title}
                  sx={{
                    width: '100%',
                    height: 230,
                    objectFit: 'cover',
                    display: 'block',
                    transition: '0.3s',
                  }}
                />

                <Box
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    alignItems: 'flex-end',
                    p: 2,
                    background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
                  }}
                >
                  <Typography component="p" sx={{ color: '#ffffff', fontWeight: 700 }}>
                    {item.title}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        </Box>

        {/* Register call to action */}
        <Box
          sx={{
            backgroundColor: '#fff0f6',
            borderRadius: 4,
            textAlign: 'center',
            py: { xs: 5, md: 7 },
            px: 2,
          }}
        >
          <Typography
            component="h2"
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' }, fontWeight: 700, mb: 2 }}
          >
            Ready to Plan Your Celebration?
          </Typography>

          <Typography component="p" color="text.secondary" sx={{ mb: 3 }}>
            Create an account to contact organisers, request quotations and plan
            your event.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              gap: 2,
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <Button
              variant="contained"
              size="large"
              component={Link}
              to="/register"
              sx={{ backgroundColor: '#e85d9e', '&:hover': { backgroundColor: '#d44889' } }}
            >
              Create Account
            </Button>

            <Button
              variant="outlined"
              size="large"
              component={Link}
              to="/login"
              sx={{ borderColor: '#e85d9e', color: '#d44889' }}
            >
              Login
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
}

export default ExploreEventsPage;
