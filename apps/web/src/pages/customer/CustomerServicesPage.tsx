
import { useEffect, useState } from 'react';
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
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';
import {
  Business,
  LocationOn,
  Send,
  Storefront,
} from '@mui/icons-material';

import {
  getAvailableOrganizerServices,
  type OrganizerService,
} from '../../services/organizer-service.service';

import {
  createEnquiry,
} from '../../services/enquiry.service';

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

function CustomerServicesPage() {
  const [services, setServices] = useState<AvailableService[]>([]);
  const [events, setEvents] = useState<BirthdayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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
      setFormError('Please select a birthday event.');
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

  const formatPrice = (service: AvailableService) => {
    if (service.pricingType === 'custom-quote') {
      return 'Request a quote';
    }

    const price = service.price?.toLocaleString('en-IN');

    if (!price) return 'Price not available';

    return service.pricingType === 'starting-from'
      ? `Starting from ₹${price}`
      : `₹${price}`;
  };

  return (
    <Box>
      <Box className="mb-6">
        <Typography variant="h4" sx={{ fontWeight: 700 }}>
          Browse Birthday Services
        </Typography>

        <Typography color="text.secondary" className="mt-2">
          Discover birthday party services from professional organizers.
        </Typography>
      </Box>

      {successMessage && (
        <Alert
          severity="success"
          className="mb-4"
          onClose={() => setSuccessMessage('')}
        >
          {successMessage}
        </Alert>
      )}

      {loading && (
        <Box className="flex justify-center py-12">
          <CircularProgress />
        </Box>
      )}

      {!loading && error && (
        <Alert severity="error" className="mb-4">
          {error}
        </Alert>
      )}

      {!loading && !error && services.length === 0 && (
        <Card elevation={2}>
          <CardContent className="text-center py-12">
            <Storefront
              color="primary"
              sx={{ fontSize: 64, mb: 2 }}
            />

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No services available yet
            </Typography>

            <Typography color="text.secondary" className="mt-2">
              Please check again later. Organizers will appear here when they
              publish their services.
            </Typography>
          </CardContent>
        </Card>
      )}

      {!loading && !error && services.length > 0 && (
        <Grid container spacing={3}>
          {services.map((service) => (
            <Grid
              key={service._id}
              size={{ xs: 12, sm: 6, lg: 4 }}
            >
              <Card elevation={2} className="h-full">
                {service.images?.[0] && (
                  <Box
                    component="img"
                    src={service.images[0]}
                    alt={service.serviceName}
                    sx={{
                      width: '100%',
                      height: 190,
                      objectFit: 'cover',
                    }}
                  />
                )}

                <CardContent>
                  <Box className="flex justify-between items-start gap-2 mb-2">
                    <Typography
                      variant="h6"
                      sx={{ fontWeight: 700 }}
                    >
                      {service.serviceName}
                    </Typography>

                    <Chip
                      label={categoryLabels[service.category] || service.category}
                      color="primary"
                      size="small"
                    />
                  </Box>

                  <Typography
                    color="text.secondary"
                    variant="body2"
                    className="mb-3"
                    sx={{ minHeight: 60 }}
                  >
                    {service.description}
                  </Typography>

                  <Box className="flex items-center gap-2 mb-2">
                    <Business color="action" fontSize="small" />

                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      {service.organizer?.businessName || 'Organizer'}
                    </Typography>
                  </Box>

                  {service.organizer?.businessAddress && (
                    <Box className="flex items-start gap-2 mb-3">
                      <LocationOn
                        color="action"
                        fontSize="small"
                      />

                      <Typography
                        variant="body2"
                        color="text.secondary"
                      >
                        {service.organizer.businessAddress}
                      </Typography>
                    </Box>
                  )}

                  <Box className="mt-3 mb-4">
                    <Typography
                      variant="h6"
                      color="primary"
                      sx={{ fontWeight: 700 }}
                    >
                      {formatPrice(service)}
                    </Typography>
                  </Box>

                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<Send />}
                    onClick={() => handleOpenEnquiry(service)}
                  >
                    Send Enquiry
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      <Dialog
        open={openDialog}
        onClose={handleCloseDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Send Service Enquiry
        </DialogTitle>

        <DialogContent>
          <Box className="flex flex-col gap-4 pt-2">
            {selectedService && (
              <Alert severity="info">
                Enquiring about: <strong>{selectedService.serviceName}</strong>
                {selectedService.organizer?.businessName &&
                  ` by ${selectedService.organizer.businessName}`}
              </Alert>
            )}

            {formError && (
              <Alert severity="error">
                {formError}
              </Alert>
            )}

            {events.length === 0 ? (
              <Alert severity="warning">
                You need to create a birthday event before sending an enquiry.
                Go to My Birthday Events and create one first.
              </Alert>
            ) : (
              <TextField
                select
                label="Select Birthday Event"
                fullWidth
                required
                value={selectedEventId}
                onChange={(e) => setSelectedEventId(e.target.value)}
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
            />
          </Box>
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button
            onClick={handleCloseDialog}
            disabled={saving}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            startIcon={<Send />}
            onClick={handleSubmitEnquiry}
            disabled={saving || events.length === 0}
          >
            {saving ? 'Sending...' : 'Submit Enquiry'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CustomerServicesPage;
