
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

  const sectionTitleSx = {
    fontWeight: 700,
    color: '#172554',
    mb: 0.5,
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      backgroundColor: '#fff',
    },
  };

  const SectionHeading = ({
    icon,
    title,
    description,
  }: {
    icon: React.ReactNode;
    title: string;
    description: string;
  }) => (
    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 2 }}>
      <Box
        sx={{
          width: 40,
          height: 40,
          borderRadius: 2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#eff6ff',
          color: '#2563eb',
          flexShrink: 0,
        }}
      >
        {icon}
      </Box>

      <Box>
        <Typography variant="subtitle1" sx={sectionTitleSx}>
          {title}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          {description}
        </Typography>
      </Box>
    </Box>
  );

  const sectionSx = {
    p: { xs: 2, sm: 2.5 },
    border: '1px solid #e5eaf3',
    borderRadius: 3,
    backgroundColor: '#fff',
  };

  return (
    <Box>
      {/* Page Header */}
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700 }}>
            My Birthday Events
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            View and manage all your birthday celebrations.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={handleOpenCreate}
          sx={{ borderRadius: 2, px: 2.5, py: 1.2, fontWeight: 700 }}
        >
          Create Birthday Event
        </Button>
      </Box>

      {/* Loading */}
      {loading && (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 12 }}>
          <CircularProgress />
        </Box>
      )}

      {/* Error */}
      {!loading && error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Empty State */}
      {!loading && !error && events.length === 0 && (
        <Card elevation={0} sx={{ border: '1px solid #e5eaf3', borderRadius: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 8 }}>
            <Cake color="primary" sx={{ fontSize: 64, mb: 2 }} />

            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              No birthday events yet
            </Typography>

            <Typography color="text.secondary" sx={{ mt: 1 }}>
              Start planning your celebration by creating your first event.
            </Typography>

            <Button
              variant="contained"
              startIcon={<Add />}
              sx={{ mt: 3, borderRadius: 2 }}
              onClick={handleOpenCreate}
            >
              Create Your First Event
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Event Cards */}
      {!loading && !error && events.length > 0 && (
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              md: 'repeat(2, minmax(0, 1fr))',
              lg: 'repeat(3, minmax(0, 1fr))',
            },
            gap: 3,
          }}
        >
          {events.map((event) => (
            <Card
              key={event._id}
              elevation={0}
              sx={{
                height: '100%',
                border: '1px solid #e5eaf3',
                borderRadius: 3,
                overflow: 'hidden',
                transition: '0.2s',
                '&:hover': {
                  boxShadow: '0 8px 28px rgba(15, 23, 42, 0.08)',
                  transform: 'translateY(-2px)',
                },
              }}
            >
              <CardContent sx={{ p: 2.5 }}>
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

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 1,
                    mb: 2,
                  }}
                >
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

                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'flex-end',
                      gap: 0.75,
                    }}
                  >
                    <Chip
                      label={event.status}
                      color={getStatusColor(event.status)}
                      size="small"
                    />

                    <Chip
                      label={
                        event.visibility === 'public' ? 'Published' : 'Private'
                      }
                      color={
                        event.visibility === 'public' ? 'success' : 'default'
                      }
                      variant="outlined"
                      size="small"
                    />
                  </Box>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <CalendarMonth color="action" fontSize="small" />
                  <Typography variant="body2">
                    {formatDate(event.eventDate)}
                    {event.eventTime && ` · ${event.eventTime}`}
                  </Typography>
                </Box>

                {event.theme && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Palette color="action" fontSize="small" />
                    <Typography variant="body2">
                      Theme: {event.theme}
                    </Typography>
                  </Box>
                )}

                {event.guestCount !== undefined && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <Groups color="action" fontSize="small" />
                    <Typography variant="body2">
                      {event.guestCount} guests
                    </Typography>
                  </Box>
                )}

                {event.venueAddress && (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <LocationOn color="action" fontSize="small" />
                    <Typography variant="body2">
                      {event.venueAddress}
                    </Typography>
                  </Box>
                )}

                <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid #e5eaf3' }}>
                  <Typography color="text.secondary" variant="body2">
                    Estimated Budget
                  </Typography>

                  <Typography variant="h6" sx={{ fontWeight: 700 }}>
                    {formatBudget(event.budget)}
                  </Typography>
                </Box>

                {(event.status === 'draft' ||
                  event.status === 'planning') && (
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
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
          ))}
        </Box>
      )}

      {/* Create / Edit Event Dialog */}
      <Dialog
        open={openForm}
        onClose={handleCloseForm}
        fullWidth
        maxWidth="md"
        scroll="paper"
        slotProps={{
          paper: {
            sx: {
              borderRadius: { xs: 2, sm: 3 },
              overflow: 'hidden',
              maxHeight: '92vh',
            },
          },
        }}
      >
        {/* Dialog Header */}
        <DialogTitle
          sx={{
            p: 0,
            background: 'linear-gradient(120deg, #123c91 0%, #2563eb 60%, #60a5fa 100%)',
            color: '#fff',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              px: { xs: 2.5, sm: 3.5 },
              py: 3,
            }}
          >
            <Box
              sx={{
                width: 54,
                height: 54,
                borderRadius: 2.5,
                backgroundColor: 'rgba(255,255,255,0.16)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Cake sx={{ fontSize: 32, color: '#fff' }} />
            </Box>

            <Box>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {editingEventId ? 'Edit Your Birthday Event' : 'Plan a Birthday Celebration'}
              </Typography>

              <Typography
                variant="body2"
                sx={{ color: 'rgba(255,255,255,0.85)', mt: 0.5 }}
              >
                Tell us about your celebration. You can update these details later.
              </Typography>
            </Box>
          </Box>
        </DialogTitle>

        {/* Scrollable Form Content */}
        <DialogContent
          dividers
          sx={{
            p: { xs: 2, sm: 3 },
            backgroundColor: '#f8faff',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
            {formError && (
              <Alert severity="error" sx={{ borderRadius: 2 }}>
                {formError}
              </Alert>
            )}

            {/* Birthday Details */}
            <Box sx={sectionSx}>
              <SectionHeading
                icon={<Cake />}
                title="Birthday Details"
                description="Who are we celebrating?"
              />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '2fr 1fr' },
                  gap: 2,
                }}
              >
                <TextField
                  label="Birthday Person's Name"
                  placeholder="Enter the birthday person's name"
                  fullWidth
                  required
                  value={formData.birthdayPersonName || ''}
                  onChange={(e) =>
                    handleFieldChange('birthdayPersonName', e.target.value)
                  }
                  sx={fieldSx}
                />

                <TextField
                  label="Age"
                  placeholder="Age"
                  type="number"
                  fullWidth
                  value={formData.age ?? ''}
                  onChange={(e) => handleFieldChange('age', e.target.value)}
                  slotProps={{
                    htmlInput: { min: 0, max: 120 },
                  }}
                  sx={fieldSx}
                />
              </Box>
            </Box>

            {/* Date and Venue */}
            <Box sx={sectionSx}>
              <SectionHeading
                icon={<CalendarMonth />}
                title="Date & Venue"
                description="When and where will the celebration happen?"
              />

              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
                  gap: 2,
                }}
              >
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
                  sx={fieldSx}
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
                  sx={fieldSx}
                />

                <TextField
                  label="Venue Type"
                  select
                  fullWidth
                  value={formData.venueType || 'not-decided'}
                  onChange={(e) =>
                    handleFieldChange('venueType', e.target.value)
                  }
                  sx={fieldSx}
                >
                  <MenuItem value="not-decided">Not decided yet</MenuItem>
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
                  sx={fieldSx}
                />

                <Box sx={{ gridColumn: { xs: 'auto', sm: '1 / -1' } }}>
                  <TextField
                    label="Venue Address"
                    placeholder="Enter the event location or address"
                    fullWidth
                    multiline
                    rows={2}
                    value={formData.venueAddress || ''}
                    onChange={(e) =>
                      handleFieldChange('venueAddress', e.target.value)
                    }
                    sx={fieldSx}
                  />
                </Box>
              </Box>
            </Box>

            {/* Theme Selection */}
            <Box sx={sectionSx}>
              <SectionHeading
                icon={<Palette />}
                title="Birthday Theme"
                description="Choose an inspiration photo uploaded by event organisers."
              />

              {selectedThemePhoto ? (
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: { xs: '1fr', sm: '180px 1fr' },
                    gap: 2,
                    alignItems: 'center',
                    p: 1.5,
                    borderRadius: 2.5,
                    backgroundColor: '#eff6ff',
                  }}
                >
                  <Box
                    component="img"
                    src={selectedThemePhoto.mediaUrl}
                    alt={selectedThemePhoto.title}
                    sx={{
                      width: '100%',
                      height: 140,
                      objectFit: 'cover',
                      borderRadius: 2,
                    }}
                  />

                  <Box>
                    <Chip
                      size="small"
                      color="primary"
                      label="Theme selected"
                      sx={{ mb: 1 }}
                    />

                    <Typography sx={{ fontWeight: 700 }}>
                      {selectedThemePhoto.title}
                    </Typography>

                    <Typography variant="body2" color="text.secondary">
                      {selectedThemePhoto.theme}
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Palette />}
                        onClick={handleBrowseThemePhotos}
                      >
                        Change Photo
                      </Button>

                      <Button
                        size="small"
                        color="error"
                        onClick={handleRemoveThemePhoto}
                      >
                        Remove
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ) : (
                <Box
                  sx={{
                    p: { xs: 2, sm: 3 },
                    border: '1.5px dashed #93b4f5',
                    borderRadius: 2.5,
                    backgroundColor: '#f8fbff',
                    textAlign: 'center',
                  }}
                >
                  <Palette sx={{ fontSize: 36, color: '#2563eb', mb: 1 }} />

                  <Typography sx={{ fontWeight: 700 }}>
                    Find your birthday inspiration
                  </Typography>

                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.5, mb: 2 }}
                  >
                    Explore decoration and birthday theme photos from organisers.
                  </Typography>

                  <Button
                    variant="contained"
                    startIcon={<Palette />}
                    onClick={handleBrowseThemePhotos}
                    sx={{ borderRadius: 2, px: 3 }}
                  >
                    Browse Theme Photos
                  </Button>
                </Box>
              )}
            </Box>

            {/* Budget and Requirements */}
            <Box sx={sectionSx}>
              <SectionHeading
                icon={<Groups />}
                title="Budget & Requirements"
                description="Help organisers understand what you have in mind."
              />

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <TextField
                  label="Estimated Budget (₹)"
                  placeholder="Example: 25000"
                  type="number"
                  fullWidth
                  value={formData.budget ?? ''}
                  onChange={(e) =>
                    handleFieldChange('budget', e.target.value)
                  }
                  slotProps={{
                    htmlInput: { min: 0 },
                  }}
                  sx={fieldSx}
                />

                <TextField
                  label="Additional Requirements"
                  placeholder="Tell us about decorations, activities, food, music or any special requests..."
                  fullWidth
                  multiline
                  rows={3}
                  value={formData.additionalRequirements || ''}
                  onChange={(e) =>
                    handleFieldChange('additionalRequirements', e.target.value)
                  }
                  sx={fieldSx}
                />
              </Box>
            </Box>
          </Box>
        </DialogContent>

        {/* Fixed Footer */}
        <DialogActions
          sx={{
            px: { xs: 2, sm: 3 },
            py: 2,
            borderTop: '1px solid #e5eaf3',
            backgroundColor: '#fff',
            justifyContent: 'space-between',
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: { xs: 'none', sm: 'block' } }}
          >
            You can save this event as a draft and publish it later.
          </Typography>

          <Box sx={{ display: 'flex', gap: 1.5, ml: 'auto' }}>
            <Button
              onClick={handleCloseForm}
              disabled={saving}
              sx={{ borderRadius: 2, fontWeight: 700 }}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              onClick={handleSaveEvent}
              disabled={saving}
              sx={{
                borderRadius: 2,
                px: 3,
                fontWeight: 700,
                minWidth: 140,
              }}
            >
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : editingEventId ? (
                'Save Changes'
              ) : (
                'Create Event'
              )}
            </Button>
          </Box>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CustomerEventsPage;
