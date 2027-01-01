
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import {
  Business,
  LocationOn,
  Search,
  Send,
  Storefront,
  Celebration,
  Tune,
} from '@mui/icons-material';

import {
  getAvailableOrganizerServices,
  type OrganizerService,
} from '../../services/organizer-service.service';

import { createEnquiry } from '../../services/enquiry.service';

import {
  getMyEvents,
  type BirthdayEvent,
} from '../../services/event.service';

type AvailableService = OrganizerService & {
  organizer: {
    businessName: string;
    description?: string;
    businessCategory: string;
    businessAddress: string;
    serviceAreas: string[];
    businessMobile: string;
    businessEmail: string;
    logo?: string;
  } | null;
};

const categoryLabels: Record<string, string> = {
  decoration: 'Decoration',
  catering: 'Catering',
  photography: 'Photography',
  entertainment: 'Entertainment',
  'complete-planning': 'Complete Planning',
};

const categoryOptions = [
  { value: 'all', label: 'All Services' },
  { value: 'decoration', label: 'Decoration' },
  { value: 'catering', label: 'Catering' },
  { value: 'photography', label: 'Photography' },
  { value: 'entertainment', label: 'Entertainment' },
  { value: 'complete-planning', label: 'Complete Planning' },
];

const filterInputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 2,
    backgroundColor: '#fff',
    '& fieldset': {
      borderColor: '#ead7e2',
    },
    '&:hover fieldset': {
      borderColor: '#bd668e',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#a83270',
    },
  },
  '& .MuiInputLabel-root.Mui-focused': {
    color: '#a83270',
  },
};

function CustomerServicesPage() {
  const [services, setServices] = useState<AvailableService[]>([]);
  const [events, setEvents] = useState<BirthdayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [locationFilter, setLocationFilter] = useState('');
  const [budgetFilter, setBudgetFilter] = useState('all');

  const [openDialog, setOpenDialog] = useState(false);
  const [selectedService, setSelectedService] =
    useState<AvailableService | null>(null);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const fetchData = async () => {
    try {
      setError('');

      const [serviceData, eventData] = await Promise.all([
        getAvailableOrganizerServices(),
        getMyEvents(),
      ]);

      setServices(serviceData);
      setEvents(eventData);
    } catch (err) {
      console.error('Failed to load services:', err);
      setError('Unable to load available services. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchData();
  }, []);

  const formatPrice = (service: AvailableService) => {
    if (service.pricingType === 'custom-quote') {
      return 'Request a Quote';
    }

    const price = service.price?.toLocaleString('en-IN');

    if (!price) return 'Price not available';

    return service.pricingType === 'starting-from'
      ? `Starting from ₹${price}`
      : `₹${price}`;
  };

  const filteredServices = useMemo(() => {
    return services.filter((service) => {
      const searchText = [
        service.serviceName,
        service.description,
        service.organizer?.businessName,
        service.organizer?.businessAddress,
        ...(service.organizer?.serviceAreas || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesSearch = searchText.includes(
        searchTerm.trim().toLowerCase(),
      );

      const matchesCategory =
        selectedCategory === 'all' ||
        service.category === selectedCategory;

      const locationText = [
        service.organizer?.businessAddress,
        ...(service.organizer?.serviceAreas || []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();

      const matchesLocation = locationText.includes(
        locationFilter.trim().toLowerCase(),
      );

      const price = Number(service.price || 0);

      let matchesBudget = true;

      if (budgetFilter === 'under-5000') {
        matchesBudget =
          service.pricingType !== 'custom-quote' && price <= 5000;
      } else if (budgetFilter === 'under-10000') {
        matchesBudget =
          service.pricingType !== 'custom-quote' && price <= 10000;
      } else if (budgetFilter === 'under-25000') {
        matchesBudget =
          service.pricingType !== 'custom-quote' && price <= 25000;
      } else if (budgetFilter === 'above-25000') {
        matchesBudget =
          service.pricingType !== 'custom-quote' && price > 25000;
      }

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesBudget
      );
    });
  }, [
    services,
    searchTerm,
    selectedCategory,
    locationFilter,
    budgetFilter,
  ]);

  const handleOpenEnquiry = (service: AvailableService) => {
    setSelectedService(service);
    setSelectedEventId('');
    setMessage('');
    setFormError('');
    setSuccessMessage('');
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    if (saving) return;

    setOpenDialog(false);
    setSelectedService(null);
    setFormError('');
  };

  const handleSubmitEnquiry = async () => {
    setFormError('');

    if (!selectedService) {
      setFormError('Please select a service.');
      return;
    }

    if (!selectedEventId) {
      setFormError('Please select an event.');
      return;
    }

    if (message.trim().length < 10) {
      setFormError('Please enter at least 10 characters in your message.');
      return;
    }

    try {
      setSaving(true);

      await createEnquiry({
        eventId: selectedEventId,
        organizerServiceId: selectedService._id,
        message: message.trim(),
      });

      setOpenDialog(false);
      setSelectedService(null);
      setSuccessMessage(
        'Your enquiry has been sent successfully to the organizer.',
      );
    } catch (err) {
      console.error('Failed to send enquiry:', err);
      setFormError('Unable to send your enquiry. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('all');
    setLocationFilter('');
    setBudgetFilter('all');
  };

  return (
    <Box sx={{ width: '100%', pb: 5 }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          borderRadius: { xs: 2, md: 3 },
          p: { xs: 3, sm: 4, md: 5 },
          mb: 4,
          color: '#fff',
          background:
            'linear-gradient(110deg, #542044 0%, #923564 55%, #e77a70 100%)',
          '&::after': {
            content: '""',
            position: 'absolute',
            width: 230,
            height: 230,
            borderRadius: '50%',
            backgroundColor: 'rgba(255,255,255,0.08)',
            right: -65,
            top: -85,
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1, maxWidth: 720 }}>
          <Chip
            icon={<Celebration sx={{ color: '#fff !important' }} />}
            label="MAKE YOUR CELEBRATION SPECIAL"
            sx={{
              mb: 2,
              color: '#fff',
              backgroundColor: 'rgba(255,255,255,0.16)',
              fontWeight: 700,
              letterSpacing: 0.5,
            }}
          />

          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 28, sm: 36, md: 42 },
              fontWeight: 800,
              lineHeight: 1.2,
              mb: 1.5,
            }}
          >
            Find the Perfect Services for Your Celebration
          </Typography>

          <Typography
            sx={{
              color: '#ffe6ec',
              fontSize: { xs: 14, sm: 16 },
              lineHeight: 1.7,
              maxWidth: 600,
            }}
          >
            Discover professional decorators, caterers, photographers and
            event planners to make your special moments unforgettable.
          </Typography>

          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1,
              mt: 3,
            }}
          >
            <Chip
              label={`${services.length} Services Available`}
              sx={{
                color: '#672345',
                backgroundColor: '#ffe0e6',
                fontWeight: 700,
              }}
            />
            <Chip
              label="Professional Organizers"
              sx={{
                color: '#fff',
                backgroundColor: 'rgba(255,255,255,0.16)',
                fontWeight: 600,
              }}
            />
          </Box>
        </Box>
      </Box>

      {/* Success Message */}
      {successMessage && (
        <Alert
          severity="success"
          sx={{ mb: 3, borderRadius: 2 }}
          onClose={() => setSuccessMessage('')}
        >
          {successMessage}
        </Alert>
      )}

      {/* Search and Filters */}
      <Box
        sx={{
          backgroundColor: '#fff',
          border: '1px solid #f0e1e8',
          borderRadius: 3,
          p: { xs: 2, md: 3 },
          mb: 4,
          boxShadow: '0 4px 18px rgba(84,32,68,0.05)',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            mb: 2,
          }}
        >
          <Tune sx={{ color: '#a83270' }} />
          <Typography
            component="h2"
            sx={{ fontSize: 18, fontWeight: 800, color: '#542044' }}
          >
            Find Your Ideal Service
          </Typography>
        </Box>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, minmax(0, 1fr))',
              lg: '2fr 1fr 1fr 1fr',
            },
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search services or organizers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            sx={filterInputSx}
            slotProps={{
              input: {
                startAdornment: (
                  <Search sx={{ color: '#a83270', mr: 1 }} />
                ),
              },
            }}
          />

          <TextField
            select
            fullWidth
            size="small"
            label="Service Category"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            sx={filterInputSx}
          >
            {categoryOptions.map((category) => (
              <MenuItem key={category.value} value={category.value}>
                {category.label}
              </MenuItem>
            ))}
          </TextField>

          <TextField
            fullWidth
            size="small"
            label="Location"
            placeholder="Enter location"
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            sx={filterInputSx}
            slotProps={{
              input: {
                startAdornment: (
                  <LocationOn sx={{ color: '#a83270', mr: 1 }} />
                ),
              },
            }}
          />

          <TextField
            select
            fullWidth
            size="small"
            label="Budget"
            value={budgetFilter}
            onChange={(e) => setBudgetFilter(e.target.value)}
            sx={filterInputSx}
          >
            <MenuItem value="all">Any Budget</MenuItem>
            <MenuItem value="under-5000">Up to ₹5,000</MenuItem>
            <MenuItem value="under-10000">Up to ₹10,000</MenuItem>
            <MenuItem value="under-25000">Up to ₹25,000</MenuItem>
            <MenuItem value="above-25000">Above ₹25,000</MenuItem>
          </TextField>
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            mt: 2,
          }}
        >
          <Button
            onClick={resetFilters}
            sx={{
              color: '#a83270',
              fontWeight: 700,
              textTransform: 'none',
            }}
          >
            Clear Filters
          </Button>
        </Box>
      </Box>

      {/* Loading */}
      {loading && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            py: 10,
            gap: 2,
          }}
        >
          <CircularProgress sx={{ color: '#a83270' }} />
          <Typography color="text.secondary">
            Finding available services...
          </Typography>
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
          <Button
            size="small"
            onClick={() => {
              setLoading(true);
              void fetchData();
            }}
            sx={{ ml: 1 }}
          >
            Retry
          </Button>
        </Alert>
      )}

      {/* Empty Services */}
      {!loading && !error && services.length === 0 && (
        <Card
          elevation={0}
          sx={{
            borderRadius: 3,
            border: '1px solid #f0e1e8',
            backgroundColor: '#fff',
          }}
        >
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Storefront sx={{ fontSize: 65, color: '#c36b91', mb: 2 }} />

            <Typography
              component="h2"
              sx={{ fontSize: 21, fontWeight: 800, color: '#542044' }}
            >
              No Services Available Yet
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Professional organizers will appear here when they publish
              their services. Please check again later.
            </Typography>
          </CardContent>
        </Card>
      )}

      {/* Service Results */}
      {!loading && !error && services.length > 0 && (
        <>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 1,
              mb: 2.5,
            }}
          >
            <Box>
              <Typography
                component="h2"
                sx={{ fontSize: 23, fontWeight: 800, color: '#542044' }}
              >
                Explore Available Services
              </Typography>

              <Typography color="text.secondary" variant="body2">
                Find the right professionals for your event.
              </Typography>
            </Box>

            <Chip
              label={`${filteredServices.length} results`}
              sx={{
                color: '#8f315f',
                backgroundColor: '#fbeaf1',
                fontWeight: 700,
              }}
            />
          </Box>

          {filteredServices.length === 0 ? (
            <Card
              elevation={0}
              sx={{
                borderRadius: 3,
                border: '1px solid #f0e1e8',
              }}
            >
              <CardContent sx={{ textAlign: 'center', py: 7 }}>
                <Search sx={{ fontSize: 52, color: '#c36b91', mb: 1 }} />

                <Typography
                  sx={{ fontSize: 19, fontWeight: 800, color: '#542044' }}
                >
                  No Matching Services Found
                </Typography>

                <Typography color="text.secondary" sx={{ mt: 1 }}>
                  Try changing your search or filters.
                </Typography>

                <Button
                  onClick={resetFilters}
                  sx={{
                    mt: 2,
                    color: '#a83270',
                    fontWeight: 700,
                    textTransform: 'none',
                  }}
                >
                  Clear All Filters
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'repeat(2, minmax(0, 1fr))',
                  lg: 'repeat(3, minmax(0, 1fr))',
                },
                gap: 3,
                alignItems: 'stretch',
              }}
            >
              {filteredServices.map((service) => (
                <Card
                  key={service._id}
                  elevation={0}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    overflow: 'hidden',
                    borderRadius: 3,
                    border: '1px solid #f0e1e8',
                    backgroundColor: '#fff',
                    transition: 'transform 0.2s, box-shadow 0.2s',
                    '&:hover': {
                      transform: 'translateY(-5px)',
                      boxShadow: '0 12px 28px rgba(84,32,68,0.12)',
                    },
                  }}
                >
                  {/* Service Image */}
                  <Box
                    sx={{
                      height: 210,
                      position: 'relative',
                      overflow: 'hidden',
                      background:
                        'linear-gradient(135deg, #f6dce7, #f9c9bd)',
                    }}
                  >
                    {service.images?.[0] ? (
                      <Box
                        component="img"
                        src={service.images[0]}
                        alt={service.serviceName}
                        sx={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    ) : (
                      <Box
                        sx={{
                          width: '100%',
                          height: '100%',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'center',
                          alignItems: 'center',
                          color: '#8f315f',
                          gap: 1,
                        }}
                      >
                        <Storefront sx={{ fontSize: 55 }} />
                          <Typography sx={{ fontWeight: 700 }}>
                            Service Preview
                          </Typography>
                      </Box>
                    )}

                    <Chip
                      label={
                        categoryLabels[service.category] || service.category
                      }
                      size="small"
                      sx={{
                        position: 'absolute',
                        top: 14,
                        right: 14,
                        color: '#fff',
                        background:
                          'linear-gradient(110deg, #8f315f, #d45b72)',
                        fontWeight: 700,
                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                      }}
                    />
                  </Box>

                  <CardContent
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      flexGrow: 1,
                      p: 2.5,
                    }}
                  >
                    <Typography
                      component="h3"
                      sx={{
                        fontSize: 19,
                        fontWeight: 800,
                        color: '#30233a',
                        mb: 1,
                      }}
                    >
                      {service.serviceName}
                    </Typography>

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{
                        lineHeight: 1.7,
                        minHeight: 48,
                        mb: 2,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }}
                    >
                      {service.description || 'Professional event services for your special celebration.'}
                    </Typography>

                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 1.5,
                      }}
                    >
                      <Business sx={{ fontSize: 19, color: '#a83270' }} />

                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 700, color: '#493345' }}
                      >
                        {service.organizer?.businessName || 'Organizer'}
                      </Typography>
                    </Box>

                    {service.organizer?.businessAddress && (
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: 1,
                          mb: 1,
                        }}
                      >
                        <LocationOn
                          sx={{
                            fontSize: 19,
                            color: '#a83270',
                            mt: 0.2,
                          }}
                        />

                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ lineHeight: 1.5 }}
                        >
                          {service.organizer.businessAddress}
                        </Typography>
                      </Box>
                    )}

                    {service.organizer?.serviceAreas?.length ? (
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mb: 2, ml: 3.5 }}
                      >
                        Service areas: {service.organizer.serviceAreas.join(', ')}
                      </Typography>
                    ) : (
                      <Box sx={{ mb: 2 }} />
                    )}

                    <Box
                      sx={{
                        mt: 'auto',
                        pt: 2,
                        borderTop: '1px solid #f2e5eb',
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: '#8b7180',
                          fontWeight: 600,
                        }}
                      >
                        PACKAGE PRICE
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 21,
                          fontWeight: 800,
                          color: '#a83270',
                          mb: 2,
                        }}
                      >
                        {formatPrice(service)}
                      </Typography>

                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<Send />}
                        onClick={() => handleOpenEnquiry(service)}
                        sx={{
                          py: 1.2,
                          borderRadius: 2,
                          fontWeight: 700,
                          textTransform: 'none',
                          background:
                            'linear-gradient(110deg, #8f315f, #d45b72)',
                          boxShadow: '0 4px 12px rgba(143,49,95,0.2)',
                          '&:hover': {
                            background:
                              'linear-gradient(110deg, #74264e, #c64d69)',
                            boxShadow: '0 6px 16px rgba(143,49,95,0.28)',
                          },
                        }}
                      >
                        Send Enquiry
                      </Button>
                    </Box>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </>
      )}

      {/* Enquiry Dialog */}
      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              overflow: 'hidden',
            },
          },
        }}
      >
        <DialogTitle
          sx={{
            color: '#fff',
            fontWeight: 800,
            background:
              'linear-gradient(110deg, #542044, #a83270, #d45b72)',
            py: 2.5,
          }}
        >
          Send Service Enquiry
        </DialogTitle>

        <DialogContent sx={{ pt: '24px !important' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {selectedService && (
              <Alert severity="info" sx={{ borderRadius: 2 }}>
                Enquiring about: <strong>{selectedService.serviceName}</strong>
                {selectedService.organizer?.businessName &&
                  ` by ${selectedService.organizer.businessName}`}
              </Alert>
            )}

            {formError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {formError}
              </Alert>
            )}

            {events.length === 0 ? (
              <Alert severity="warning" sx={{ borderRadius: 2 }}>
                You need to create a birthday event before sending an enquiry.
                Go to My Events and create one first.
              </Alert>
            ) : (
              <TextField
                select
                label="Select Birthday Event"
                fullWidth
                required
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
                sx={filterInputSx}
              >
                {events.map((event) => (
                  <MenuItem key={event._id} value={event._id}>
                    {event.birthdayPersonName || 'Birthday Celebration'}
                    {event.age !== undefined && ` - Turning ${event.age}`}
                    {event.eventDate &&
                      ` (${new Date(event.eventDate).toLocaleDateString('en-IN')})`}
                  </MenuItem>
                ))}
              </TextField>
            )}

            <TextField
              label="Your Message"
              fullWidth
              multiline
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell the organizer about your requirements, preferences and questions..."
              helperText="Minimum 10 characters"
              sx={filterInputSx}
            />
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 3, gap: 1 }}>
          <Button
            onClick={handleCloseDialog}
            disabled={saving}
            sx={{
              color: '#8f315f',
              fontWeight: 700,
              textTransform: 'none',
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={
              saving ? (
                <CircularProgress size={18} color="inherit" />
              ) : (
                <Send />
              )
            }
            onClick={handleSubmitEnquiry}
            disabled={saving || events.length === 0}
            sx={{
              px: 3,
              borderRadius: 2,
              fontWeight: 700,
              textTransform: 'none',
              background:
                'linear-gradient(110deg, #8f315f, #d45b72)',
              '&:hover': {
                background:
                  'linear-gradient(110deg, #74264e, #c64d69)',
              },
            }}
          >
            {saving ? 'Sending...' : 'Submit Enquiry'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CustomerServicesPage;
