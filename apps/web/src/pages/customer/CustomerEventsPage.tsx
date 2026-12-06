
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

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
  Add,
  Cake,
  CalendarMonth,
  Delete,
  Edit,
  Groups,
  LocationOn,
  Palette,
} from '@mui/icons-material';

import {
  createEvent,
  deleteEvent,
  getMyEvents,
  updateEvent,
  publishEvent,
  type BirthdayEvent,
  type CreateEventPayload,
} from '../../services/event.service';

interface SelectedThemePhoto {
  _id: string;
  title: string;
  mediaUrl: string;
  theme: string;
}

interface GalleryReturnState {
  formData: CreateEventPayload;
  editingEventId: string | null;
  selectedThemePhoto: SelectedThemePhoto | null;
}

interface GalleryNavigationState {
  selectedThemePhoto?: SelectedThemePhoto;
  returnState?: GalleryReturnState;
}

const initialForm: CreateEventPayload = {
  birthdayPersonName: '',
  venueType: 'not-decided',
  status: 'draft',
};

function CustomerEventsPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [events, setEvents] = useState<BirthdayEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [openForm, setOpenForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [formData, setFormData] =
    useState<CreateEventPayload>(initialForm);

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [publishingEventId, setPublishingEventId] = useState<string | null>(
    null,
  );

  const [selectedThemePhoto, setSelectedThemePhoto] =
    useState<SelectedThemePhoto | null>(null);

  const fetchEvents = async () => {
    try {
      setError('');

      const data = await getMyEvents();
      setEvents(data);
    } catch (err) {
      console.error('Failed to fetch birthday events:', err);
      setError('Unable to load your birthday events. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchEvents();
  }, []);

  // Restore the event form after returning from the theme gallery.
  useEffect(() => {
    const navigationState = location.state as
      | GalleryNavigationState
      | null;

    if (
      !navigationState?.selectedThemePhoto ||
      !navigationState.returnState
    ) {
      return;
    }

    const returnedState = navigationState.returnState;
    const photo = navigationState.selectedThemePhoto;

    setFormData({
      ...returnedState.formData,
      theme: photo.theme,
      themeImageId: photo._id,
    });

    setEditingEventId(returnedState.editingEventId || null);
    setSelectedThemePhoto(photo);
    setFormError('');
    setOpenForm(true);

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.key]);

  const handleFieldChange = (
    field: keyof CreateEventPayload,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]:
        field === 'age' || field === 'guestCount' || field === 'budget'
          ? value === ''
            ? undefined
            : Number(value)
          : value,
    }));
  };

  const handleBrowseThemePhotos = () => {
    const returnState: GalleryReturnState = {
      formData,
      editingEventId,
      selectedThemePhoto,
    };

    navigate('/customer/themes', {
      state: {
        returnTo: location.pathname,
        returnState,
      },
    });
  };

  const handleOpenCreate = () => {
    setEditingEventId(null);
    setFormData(initialForm);
    setSelectedThemePhoto(null);
    setFormError('');
    setOpenForm(true);
  };

  const handleOpenEdit = (event: BirthdayEvent) => {
    setEditingEventId(event._id);

    setFormData({
      birthdayPersonName: event.birthdayPersonName,
      age: event.age,
      eventDate: event.eventDate
        ? event.eventDate.slice(0, 10)
        : undefined,
      eventTime: event.eventTime,
      venueAddress: event.venueAddress,
      guestCount: event.guestCount,
      theme: event.theme || undefined,
      themeImageId: event.themeImageId || undefined,
      budget: event.budget,
      venueType: event.venueType,
      additionalRequirements: event.additionalRequirements,
      status: event.status === 'planning' ? 'planning' : 'draft',
    });

    setSelectedThemePhoto(
      event.themeImageId && event.themeImageUrl
        ? {
            _id: event.themeImageId,
            title: event.theme || 'Selected theme photo',
            mediaUrl: event.themeImageUrl,
            theme: event.theme || '',
          }
        : null,
    );

    setFormError('');
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (saving) return;

    setOpenForm(false);
    setEditingEventId(null);
    setFormData(initialForm);
    setSelectedThemePhoto(null);
    setFormError('');
  };

  const handleRemoveThemePhoto = () => {
    setSelectedThemePhoto(null);

    setFormData((previous) => ({
      ...previous,
      theme: undefined,
      themeImageId: undefined,
    }));
  };

  const handleSaveEvent = async () => {
    setFormError('');

    if (!formData.birthdayPersonName?.trim()) {
      setFormError("Please enter the birthday person's name.");
      return;
    }

    try {
      setSaving(true);

      const payload: CreateEventPayload = {
        ...formData,
        theme: selectedThemePhoto?.theme || undefined,
        themeImageId: selectedThemePhoto?._id,
      };

      if (editingEventId) {
        await updateEvent(editingEventId, payload);
      } else {
        await createEvent(payload);
      }

      setOpenForm(false);
      setEditingEventId(null);
      setFormData(initialForm);
      setSelectedThemePhoto(null);

      await fetchEvents();
    } catch (err) {
      console.error('Failed to save birthday event:', err);

      setFormError(
        'Unable to save the event. Please check your details and try again.',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this draft birthday event?',
    );

    if (!confirmed) return;

    try {
      setDeletingEventId(eventId);
      setError('');

      await deleteEvent(eventId);

      setEvents((previous) =>
        previous.filter((event) => event._id !== eventId),
      );
    } catch (err) {
      console.error('Failed to delete birthday event:', err);
      setError('Unable to delete this event. Please try again.');
    } finally {
      setDeletingEventId(null);
    }
  };

  const handlePublishEvent = async (eventId: string) => {
    const confirmed = window.confirm(
      'Publish this event? Organisers will be able to view it and submit quotations.',
    );

    if (!confirmed) return;

    try {
      setPublishingEventId(eventId);
      setError('');

      await publishEvent(eventId);
      await fetchEvents();
    } catch (err) {
      console.error('Failed to publish birthday event:', err);

      setError(
        'Unable to publish this event. Please complete all required event details and try again.',
      );
    } finally {
      setPublishingEventId(null);
    }
  };

  const formatDate = (date?: string) => {
    if (!date) return 'Date not decided';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const formatBudget = (budget?: number) => {
    if (budget === undefined) return 'Not decided';

    return `₹${budget.toLocaleString('en-IN')}`;
  };

  const getStatusColor = (
    status: BirthdayEvent['status'],
  ): 'default' | 'primary' | 'success' | 'error' | 'warning' => {
    switch (status) {
      case 'planning':
        return 'primary';
      case 'confirmed':
        return 'success';
      case 'completed':
        return 'default';
      case 'cancelled':
        return 'error';
      default:
        return 'warning';
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            My Birthday Events
          </Typography>

          <Typography color="text.secondary" className="mt-2">
            View and manage all your birthday celebrations.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
        >
          Create Birthday Event
        </Button>
      </Box>

      {/* Loading */}
      {loading && (
        <Box className="flex justify-center py-12">
          <CircularProgress />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert severity="error" className="mb-4">
          {error}
        </Alert>
      )}

      {/* Empty State */}
      {!loading && !error && events.length === 0 && (
        <Card elevation={2}>
          <CardContent className="text-center py-12">
            <Cake color="primary" sx={{ fontSize: 64, mb: 2 }} />

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No birthday events yet
            </Typography>

            <Typography color="text.secondary" className="mt-2">
              Start planning your celebration by creating your first event.
            </Typography>

            <Button
              variant="contained"
              startIcon={<Add />}
              className="mt-4"
              onClick={handleOpenCreate}
            >
              Create Your First Event
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Event Cards */}
      {!loading && !error && events.length > 0 && (
        <Grid container spacing={3}>
          {events.map((event) => (
            <Grid key={event._id} size={{ xs: 12, md: 6, lg: 4 }}>
              <Card elevation={2} className="h-full">
                <CardContent>
                  {event.themeImageUrl && (
                    <Box
                      component="img"
                      src={event.themeImageUrl}
                      alt={event.theme || 'Birthday theme'}
                      sx={{
                        width: '100%',
                        height: 180,
                        objectFit: 'cover',
                        borderRadius: 2,
                        mb: 2,
                      }}
                    />
                  )}

                  <Box className="flex justify-between items-start gap-2 mb-4">
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        {event.birthdayPersonName || 'Birthday Celebration'}
                      </Typography>

                      {event.age !== undefined && (
                        <Typography color="text.secondary">
                          Turning {event.age}
                        </Typography>
                      )}
                    </Box>

                    <Box className="flex flex-col items-end gap-1">
                      <Chip
                        label={event.status}
                        color={getStatusColor(event.status)}
                        size="small"
                      />

                      <Chip
                        label={
                          event.visibility === 'public'
                            ? 'Published'
                            : 'Private'
                        }
                        color={
                          event.visibility === 'public'
                            ? 'success'
                            : 'default'
                        }
                        variant="outlined"
                        size="small"
                      />
                    </Box>
                  </Box>

                  <Box className="flex items-center gap-2 mb-3">
                    <CalendarMonth color="action" />
                    <Typography variant="body2">
                      {formatDate(event.eventDate)}
                      {event.eventTime && ` · ${event.eventTime}`}
                    </Typography>
                  </Box>

                  {event.theme && (
                    <Box className="flex items-center gap-2 mb-3">
                      <Palette color="action" />
                      <Typography variant="body2">
                        Theme: {event.theme}
                      </Typography>
                    </Box>
                  )}

                  {event.guestCount !== undefined && (
                    <Box className="flex items-center gap-2 mb-3">
                      <Groups color="action" />
                      <Typography variant="body2">
                        {event.guestCount} guests
                      </Typography>
                    </Box>
                  )}

                  {event.venueAddress && (
                    <Box className="flex items-center gap-2 mb-3">
                      <LocationOn color="action" />
                      <Typography variant="body2">
                        {event.venueAddress}
                      </Typography>
                    </Box>
                  )}

                  <Box className="mt-4 pt-3 border-t border-slate-200">
                    <Typography color="text.secondary" variant="body2">
                      Estimated Budget
                    </Typography>

                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {formatBudget(event.budget)}
                    </Typography>
                  </Box>

                  {(event.status === 'draft' ||
                    event.status === 'planning') && (
                    <Box className="flex flex-wrap gap-2 mt-4">
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit />}
                        onClick={() => handleOpenEdit(event)}
                      >
                        Edit
                      </Button>

                      {event.status === 'draft' && (
                        <Button
                          size="small"
                          variant="outlined"
                          color="error"
                          startIcon={<Delete />}
                          disabled={deletingEventId === event._id}
                          onClick={() => handleDeleteEvent(event._id)}
                        >
                          {deletingEventId === event._id
                            ? 'Deleting...'
                            : 'Delete'}
                        </Button>
                      )}

                      {event.visibility !== 'public' && (
                        <Button
                          size="small"
                          variant="contained"
                          color="success"
                          disabled={publishingEventId === event._id}
                          onClick={() => handlePublishEvent(event._id)}
                        >
                          {publishingEventId === event._id
                            ? 'Publishing...'
                            : 'Publish Event'}
                        </Button>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create / Edit Event Dialog */}
      <Dialog
        open={openForm}
        onClose={handleCloseForm}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          {editingEventId ? 'Edit Birthday Event' : 'Create Birthday Event'}
        </DialogTitle>

        <DialogContent>
          <Box className="flex flex-col gap-4 pt-2">
            {formError && <Alert severity="error">{formError}</Alert>}

            <TextField
              label="Birthday Person's Name"
              fullWidth
              required
              value={formData.birthdayPersonName || ''}
              onChange={(e) =>
                handleFieldChange('birthdayPersonName', e.target.value)
              }
            />

            <TextField
              label="Age"
              type="number"
              fullWidth
              value={formData.age ?? ''}
              onChange={(e) => handleFieldChange('age', e.target.value)}
              slotProps={{
                htmlInput: { min: 0, max: 120 },
              }}
            />

            <TextField
              label="Event Date"
              type="date"
              fullWidth
              value={formData.eventDate || ''}
              onChange={(e) =>
                handleFieldChange('eventDate', e.target.value)
              }
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              label="Event Time"
              type="time"
              fullWidth
              value={formData.eventTime || ''}
              onChange={(e) =>
                handleFieldChange('eventTime', e.target.value)
              }
              slotProps={{
                inputLabel: { shrink: true },
              }}
            />

            <TextField
              label="Venue Address"
              fullWidth
              multiline
              rows={2}
              value={formData.venueAddress || ''}
              onChange={(e) =>
                handleFieldChange('venueAddress', e.target.value)
              }
            />

            <TextField
              label="Venue Type"
              select
              fullWidth
              value={formData.venueType || 'not-decided'}
              onChange={(e) =>
                handleFieldChange('venueType', e.target.value)
              }
            >
              <MenuItem value="not-decided">Not decided</MenuItem>
              <MenuItem value="indoor">Indoor</MenuItem>
              <MenuItem value="outdoor">Outdoor</MenuItem>
            </TextField>

            <TextField
              label="Number of Guests"
              type="number"
              fullWidth
              value={formData.guestCount ?? ''}
              onChange={(e) =>
                handleFieldChange('guestCount', e.target.value)
              }
              slotProps={{
                htmlInput: { min: 1 },
              }}
            />

            {/* Birthday Theme */}
            <Box>
              <Typography
                variant="subtitle1"
                sx={{ fontWeight: 700, mb: 1 }}
              >
                Birthday Theme
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Browse photos uploaded by event organisers and choose your
                preferred birthday theme.
              </Typography>

              <Button
                variant="outlined"
                startIcon={<Palette />}
                onClick={handleBrowseThemePhotos}
                fullWidth
              >
                Browse Theme Photos
              </Button>

              {selectedThemePhoto && (
                <Box sx={{ mt: 2 }}>
                  <Typography
                    variant="subtitle2"
                    sx={{ fontWeight: 700, mb: 1 }}
                  >
                    Selected Theme: {selectedThemePhoto.theme}
                  </Typography>

                  <Box
                    component="img"
                    src={selectedThemePhoto.mediaUrl}
                    alt={selectedThemePhoto.title}
                    sx={{
                      width: '100%',
                      maxWidth: 280,
                      height: 180,
                      objectFit: 'cover',
                      borderRadius: 2,
                    }}
                  />

                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {selectedThemePhoto.title}
                  </Typography>

                  <Button
                    size="small"
                    color="error"
                    onClick={handleRemoveThemePhoto}
                  >
                    Remove Photo
                  </Button>
                </Box>
              )}
            </Box>

            <TextField
              label="Estimated Budget (₹)"
              type="number"
              fullWidth
              value={formData.budget ?? ''}
              onChange={(e) =>
                handleFieldChange('budget', e.target.value)
              }
              slotProps={{
                htmlInput: { min: 0 },
              }}
            />

            <TextField
              label="Additional Requirements"
              fullWidth
              multiline
              rows={3}
              value={formData.additionalRequirements || ''}
              onChange={(e) =>
                handleFieldChange('additionalRequirements', e.target.value)
              }
              placeholder="Tell us about any special requirements..."
            />
          </Box>
        </DialogContent>

        <DialogActions className="px-6 pb-4">
          <Button onClick={handleCloseForm} disabled={saving}>
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleSaveEvent}
            disabled={saving}
          >
            {saving
              ? 'Saving...'
              : editingEventId
                ? 'Save Changes'
                : 'Create Event'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CustomerEventsPage;
