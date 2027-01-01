
import { useEffect, useState, type ChangeEvent, type KeyboardEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Container,
  Typography,
  InputAdornment,
  TextField,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useNavigate } from 'react-router-dom';
import { getCurrentUser } from '../services/auth.service';

const heroSlides = [
  {
    title: 'Explore Events for Every Occasion',
    description:
      'Discover party ideas, decorations and event services to make your special moments unforgettable.',
    label: 'DISCOVER • CELEBRATE • ENJOY',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=1800',
  },
  {
    title: 'Make Every Birthday Magical',
    description:
      'Find beautiful balloon decorations, creative themes and unforgettable birthday setups.',
    label: 'BIRTHDAYS • BALLOONS • MEMORIES',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=1800',
  },
  {
    title: 'Celebrate Your Special Moments',
    description:
      'Discover stunning decorations and talented event professionals for every celebration.',
    label: 'YOUR CELEBRATION STARTS HERE',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=1800',
  },
  {
    title: 'Create a Celebration to Remember',
    description:
      'Explore inspiring event setups and find the perfect style for your next occasion.',
    label: 'IMAGINE • PLAN • CELEBRATE',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=1800',
  },
];

const eventCategories = [
  {
    title: 'Birthdays',
    description: 'Make every birthday special.',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=900',
    keywords: 'birthday party balloons decorations kids cake celebration',
  },
  {
    title: 'Weddings',
    description: 'Celebrate your beautiful beginning.',
    image: 'https://images.unsplash.com/photo-1519741497674-611481863552?w=900',
    keywords: 'wedding marriage bride groom ceremony reception',
  },
  {
    title: 'Engagements',
    description: 'Create memorable moments.',
    image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?w=900',
    keywords: 'engagement ring proposal couple celebration',
  },
  {
    title: 'Corporate Events',
    description: 'Professional event experiences.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=900',
    keywords: 'corporate business office conference company professional',
  },
];

const birthdayServices = [
  {
    title: 'Balloon Decorations',
    description: 'Beautiful balloon arches, backdrops and displays.',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=700',
    keywords: 'birthday balloons arches backdrops party decoration',
  },
  {
    title: 'Birthday Setups',
    description: 'Creative birthday themes and complete party setups.',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=700',
    keywords: 'birthday party themes cake decoration setup',
  },
  {
    title: 'Tattoo Artists',
    description: 'Fun temporary tattoo experiences for guests.',
    image: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=700',
    keywords: 'tattoo artist temporary tattoos guests birthday party',
  },
  {
    title: 'Event Hosts',
    description: 'Hosts to keep your celebration entertaining.',
    image: 'https://images.unsplash.com/photo-1505236858219-8359eb29e329?w=700',
    keywords: 'birthday party host entertainment anchor',
  },
  {
    title: 'DJs and Music',
    description: 'Music and entertainment to keep the party alive.',
    image: 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=700',
    keywords: 'birthday party dj music dance entertainment',
  },
  {
    title: 'Cartoon Mascots',
    description: 'Character appearances and fun photo moments.',
    image: 'https://images.unsplash.com/photo-1531058020387-3be344556be6?w=700',
    keywords: 'birthday cartoon mascot kids character party',
  },
];

const venueTypes = [
  {
    title: 'At Home',
    description: 'Celebrate with beautiful decorations at home.',
    image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=700',
    keywords: 'birthday home house decoration indoor party',
  },
  {
    title: 'At a Hall',
    description: 'Transform an event hall into a celebration space.',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=700',
    keywords: 'birthday hall banquet indoor celebration',
  },
  {
    title: 'Open Place',
    description: 'Enjoy outdoor parties and open-air celebrations.',
    image: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=700',
    keywords: 'birthday outdoor open air garden party',
  },
  {
    title: 'Corporate Venue',
    description: 'Professional balloon decorations and event setups.',
    image: 'https://images.unsplash.com/photo-1511578314322-379afb476865?w=700',
    keywords: 'corporate office business conference venue',
  },
];

const inspirationImages = [
  {
    title: 'Balloon Arch Decoration',
    image: 'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?w=700',
    keywords: 'birthday balloons arch party decoration',
  },
  {
    title: 'Elegant Birthday Setup',
    image: 'https://images.unsplash.com/photo-1464366400600-7168b8af9bc3?w=700',
    keywords: 'birthday cake elegant party celebration',
  },
  {
    title: 'Outdoor Celebration',
    image: 'https://images.unsplash.com/photo-1507504031003-b417219a0fde?w=700',
    keywords: 'birthday outdoor garden celebration party',
  },
  {
    title: 'Beautiful Event Decor',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?w=700',
    keywords: 'wedding event decoration elegant celebration',
  },
];

interface CardItem {
  title: string;
  description?: string;
  image: string;
  keywords?: string;
}

function ExploreEventsPage() {
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [activeSlide, setActiveSlide] = useState(0);
  const [checkingAuthentication, setCheckingAuthentication] = useState(false);

  useEffect(() => {
    const slideInterval = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(slideInterval);
  }, []);

  const handlePreviousSlide = () => {
    setActiveSlide((current) =>
      current === 0 ? heroSlides.length - 1 : current - 1,
    );
  };

  const handleNextSlide = () => {
    setActiveSlide((current) => (current + 1) % heroSlides.length);
  };

  const handleCardClick = async (
    destination: string,
    state?: Record<string, unknown>,
  ) => {
    if (checkingAuthentication) return;

    setCheckingAuthentication(true);

    try {
      const currentUser = await getCurrentUser();

      if (currentUser.role === 'customer') {
        navigate(destination, { state });
        return;
      }

      if (currentUser.role === 'organizer') {
        navigate('/organizer/dashboard');
        return;
      }

      navigate('/login', {
        state: {
          from: {
            pathname: destination,
            state,
          },
        },
      });
    } catch {
      navigate('/login', {
        state: {
          from: {
            pathname: destination,
            state,
          },
        },
      });
    } finally {
      setCheckingAuthentication(false);
    }
  };

  const handlePlanEvent = () => {
    void handleCardClick('/customer/my-events', {
      openCreateEvent: true,
    });
  };

  const handleSearch = () => {
    document
      .getElementById('search-results')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const searchTerm = search.trim().toLowerCase();

  const matchesSearch = (item: CardItem) => {
    if (!searchTerm) return true;

    const searchableText = [
      item.title,
      item.description ?? '',
      item.keywords ?? '',
    ]
      .join(' ')
      .toLowerCase();

    return searchableText.includes(searchTerm);
  };

  const filteredCategories = eventCategories.filter(matchesSearch);
  const filteredServices = birthdayServices.filter(matchesSearch);
  const filteredVenues = venueTypes.filter(matchesSearch);
  const filteredInspirations = inspirationImages.filter(matchesSearch);

  const hasResults =
    filteredCategories.length > 0 ||
    filteredServices.length > 0 ||
    filteredVenues.length > 0 ||
    filteredInspirations.length > 0;

  const imageCard = (
    item: CardItem,
    destination: string,
    state?: Record<string, unknown>,
  ) => {
    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        void handleCardClick(destination, state);
      }
    };

    return (
      <Card
        key={item.title}
        role="button"
        tabIndex={0}
        aria-label={`View ${item.title}`}
        onClick={() => void handleCardClick(destination, state)}
        onKeyDown={handleKeyDown}
        sx={{
          borderRadius: 3,
          overflow: 'hidden',
          cursor: checkingAuthentication ? 'wait' : 'pointer',
          transition: '0.25s',
          opacity: checkingAuthentication ? 0.75 : 1,
          '&:hover': {
            transform: 'translateY(-5px)',
            boxShadow: 5,
          },
          '&:focus-visible': {
            outline: '3px solid #C43D86',
            outlineOffset: 3,
          },
        }}
      >
        <Box
          component="img"
          src={item.image}
          alt={item.title}
          sx={{
            width: '100%',
            height: 190,
            objectFit: 'cover',
            display: 'block',
          }}
        />

        <CardContent>
          <Typography
            component="h3"
            sx={{ fontSize: '1.2rem', fontWeight: 700, mb: 1 }}
          >
            {item.title}
          </Typography>

          {item.description && (
            <Typography component="p" variant="body2" color="text.secondary">
              {item.description}
            </Typography>
          )}

          <Typography
            sx={{
              mt: 2,
              color: '#A63D70',
              fontWeight: 700,
              fontSize: '0.9rem',
            }}
          >
            Explore more →
          </Typography>
        </CardContent>
      </Card>
    );
  };

  const currentSlide = heroSlides[activeSlide];

  return (
    <Box>
      {/* Hero image slider */}
      <Box
        sx={{
          minHeight: { xs: 480, md: 560 },
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          overflow: 'hidden',
          color: '#fff',
          backgroundImage: `linear-gradient(90deg, rgba(20,15,35,0.88), rgba(20,15,35,0.35)), url("${currentSlide.image}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          transition: 'background-image 0.6s ease-in-out',
        }}
      >
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 680, py: 8 }}>
            <Chip
              label={currentSlide.label}
              variant="outlined"
              sx={{
                mb: 2,
                color: '#fff',
                borderColor: '#fff',
                backgroundColor: 'rgba(255,255,255,0.15)',
              }}
            />

            <Typography
              component="h1"
              sx={{
                fontWeight: 800,
                fontSize: { xs: '2.3rem', md: '3.5rem' },
                lineHeight: 1.15,
                mb: 2,
              }}
            >
              {currentSlide.title}
            </Typography>

            <Typography
              sx={{
                fontSize: { xs: '1rem', md: '1.2rem' },
                mb: 3,
                maxWidth: 600,
              }}
            >
              {currentSlide.description}
            </Typography>

            {/* Search bar */}
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                gap: 1.5,
                maxWidth: 650,
                alignItems: 'stretch',
              }}
            >
              <TextField
                fullWidth
                value={search}
                onChange={(event: ChangeEvent<HTMLInputElement>) =>
                  setSearch(event.target.value)
                }
                onKeyDown={(event) => {
                  if (event.key === 'Enter') handleSearch();
                }}
                placeholder="Search birthday, wedding, balloons, themes..."
                aria-label="Search events and decorations"
                size="medium"
                sx={{
                  flex: 1,
                  '& .MuiOutlinedInput-root': {
                    minHeight: 56,
                    borderRadius: 2,
                    backgroundColor: '#ffffff',
                    color: '#392438',
                    fontSize: 15,
                    boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
                    '& fieldset': {
                      border: '2px solid #D66A9B',
                    },
                    '&:hover fieldset': {
                      borderColor: '#A63D70',
                      borderWidth: 2,
                    },
                    '&.Mui-focused fieldset': {
                      borderColor: '#F28BAA',
                      borderWidth: 2,
                    },
                  },
                  '& .MuiOutlinedInput-input::placeholder': {
                    color: '#756575',
                    opacity: 1,
                  },
                }}
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <SearchIcon sx={{ color: '#A63D70', fontSize: 25 }} />
                      </InputAdornment>
                    ),
                  },
                }}
              />

              <Button
                variant="contained"
                onClick={handleSearch}
                startIcon={<SearchIcon />}
                sx={{
                  minHeight: 56,
                  borderRadius: 2,
                  background: 'linear-gradient(110deg, #A63D70, #E46E79)',
                  px: 3.5,
                  fontWeight: 700,
                  textTransform: 'none',
                  boxShadow: '0 4px 14px rgba(80,20,60,0.2)',
                  '&:hover': {
                    background: 'linear-gradient(110deg, #842B59, #CF586C)',
                  },
                }}
              >
                Search
              </Button>
            </Box>

            <Button
              variant="contained"
              size="large"
              onClick={handlePlanEvent}
              disabled={checkingAuthentication}
              sx={{
                mt: 3,
                backgroundColor: '#e85d9e',
                px: 4,
                py: 1.4,
                fontWeight: 700,
                '&:hover': { backgroundColor: '#d44889' },
              }}
            >
              ✨ Plan Your Event
            </Button>
          </Box>
        </Container>

        <Button
          onClick={handlePreviousSlide}
          aria-label="Previous slide"
          sx={{
            position: 'absolute',
            left: { xs: 10, md: 24 },
            top: '50%',
            transform: 'translateY(-50%)',
            minWidth: 42,
            width: 42,
            height: 42,
            borderRadius: '50%',
            color: '#fff',
            backgroundColor: 'rgba(0,0,0,0.4)',
            fontSize: 25,
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.7)',
            },
          }}
        >
          ‹
        </Button>

        <Button
          onClick={handleNextSlide}
          aria-label="Next slide"
          sx={{
            position: 'absolute',
            right: { xs: 10, md: 24 },
            top: '50%',
            transform: 'translateY(-50%)',
            minWidth: 42,
            width: 42,
            height: 42,
            borderRadius: '50%',
            color: '#fff',
            backgroundColor: 'rgba(0,0,0,0.4)',
            fontSize: 25,
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.7)',
            },
          }}
        >
          ›
        </Button>

        <Box
          sx={{
            position: 'absolute',
            bottom: 22,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 1.2,
          }}
        >
          {heroSlides.map((slide, index) => (
            <Box
              key={slide.title}
              component="button"
              type="button"
              aria-label={`Go to slide ${index + 1}`}
              aria-current={activeSlide === index ? 'true' : undefined}
              onClick={() => setActiveSlide(index)}
              sx={{
                width: activeSlide === index ? 28 : 10,
                height: 10,
                border: 0,
                borderRadius: 10,
                padding: 0,
                cursor: 'pointer',
                backgroundColor:
                  activeSlide === index ? '#e85d9e' : 'rgba(255,255,255,0.7)',
                transition: 'all 0.25s ease',
              }}
            />
          ))}
        </Box>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 5, md: 8 } }}>
        {searchTerm && (
          <Box id="search-results" sx={{ mb: 5 }}>
            <Typography
              component="h2"
              sx={{ fontSize: '1.6rem', fontWeight: 700, mb: 1 }}
            >
              Search Results
            </Typography>

            <Typography color="text.secondary">
              Results for "{search.trim()}"
            </Typography>
          </Box>
        )}

        {!searchTerm && <Box id="search-results" />}

        {!hasResults && (
          <Box
            sx={{
              textAlign: 'center',
              py: 8,
              px: 2,
              mb: 6,
              borderRadius: 4,
              backgroundColor: '#FFF4F8',
            }}
          >
            <SearchIcon sx={{ fontSize: 48, color: '#A63D70', mb: 1 }} />

            <Typography
              component="h2"
              sx={{ fontSize: '1.5rem', fontWeight: 700, mb: 1 }}
            >
              No matching results found
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Try searching for birthday, wedding, balloon, corporate or another
              celebration.
            </Typography>

            <Button
              variant="contained"
              onClick={() => setSearch('')}
              sx={{
                background: 'linear-gradient(110deg, #A63D70, #E46E79)',
                textTransform: 'none',
              }}
            >
              Clear Search
            </Button>
          </Box>
        )}

        {/* Event categories */}
        {filteredCategories.length > 0 && (
          <Box sx={{ mb: 8 }}>
            <Typography
              component="h2"
              sx={{ fontSize: '2rem', fontWeight: 700, mb: 1 }}
            >
              Find Events for Every Occasion
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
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
              {filteredCategories.map((item) =>
                imageCard(item, '/customer/my-events', {
                  openCreateEvent: true,
                  occasion: item.title,
                }),
              )}
            </Box>
          </Box>
        )}

        {/* Birthday services */}
        {filteredServices.length > 0 && (
          <Box sx={{ mb: 8 }}>
            <Typography
              component="h2"
              sx={{ fontSize: '2rem', fontWeight: 700, mb: 1 }}
            >
              Birthday Party Services
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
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
              {filteredServices.map((item) =>
                imageCard(item, '/customer/services', {
                  selectedService: item.title,
                }),
              )}
            </Box>
          </Box>
        )}

        {/* Venue types */}
        {filteredVenues.length > 0 && (
          <Box sx={{ mb: 8 }}>
            <Typography
              component="h2"
              sx={{ fontSize: '2rem', fontWeight: 700, mb: 1 }}
            >
              Birthday Decorations by Venue
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Choose the perfect decoration setup for your celebration location.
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
              {filteredVenues.map((item) =>
                imageCard(item, '/customer/my-events', {
                  openCreateEvent: true,
                  venue: item.title,
                }),
              )}
            </Box>
          </Box>
        )}

        {/* Inspiration gallery */}
        {filteredInspirations.length > 0 && (
          <Box sx={{ mb: 8 }}>
            <Typography
              component="h2"
              sx={{ fontSize: '2rem', fontWeight: 700, mb: 1 }}
            >
              Decoration Inspiration Gallery
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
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
              {filteredInspirations.map((item) => (
                <Box
                  key={item.title}
                  role="button"
                  tabIndex={0}
                  aria-label={`Explore ${item.title}`}
                  onClick={() =>
                    void handleCardClick('/customer/themes', {
                      selectedTheme: item.title,
                    })
                  }
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      void handleCardClick('/customer/themes', {
                        selectedTheme: item.title,
                      });
                    }
                  }}
                  sx={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 3,
                    cursor: checkingAuthentication ? 'wait' : 'pointer',
                    '&:hover img': { transform: 'scale(1.06)' },
                    '&:focus-visible': {
                      outline: '3px solid #C43D86',
                      outlineOffset: 3,
                    },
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
                      background:
                        'linear-gradient(transparent, rgba(0,0,0,0.7))',
                    }}
                  >
                    <Typography sx={{ color: '#fff', fontWeight: 700 }}>
                      {item.title}
                    </Typography>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        )}

        {/* Bottom call to action */}
        {!searchTerm && (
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
              sx={{ fontSize: '2rem', fontWeight: 700, mb: 2 }}
            >
              Ready to Plan Your Celebration?
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Start planning your celebration and find the right decorations.
            </Typography>

            <Button
              variant="contained"
              size="large"
              onClick={handlePlanEvent}
              disabled={checkingAuthentication}
              sx={{
                backgroundColor: '#e85d9e',
                '&:hover': { backgroundColor: '#d44889' },
              }}
            >
              ✨ Plan Your Event
            </Button>
          </Box>
        )}
      </Container>
    </Box>
  );
}

export default ExploreEventsPage;
