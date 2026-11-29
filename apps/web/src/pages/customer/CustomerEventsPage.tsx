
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

const initialForm: CreateEventPayload = {
  birthdayPersonName: '',
  venueType: 'not-decided',
  status: 'draft',
};

const themeOptions = [
  {
    name: 'Superhero',
    emoji: '🦸',
    description: 'Superhero decorations and activities',
  },
  {
    name: 'Space Adventure',
    emoji: '🚀',
    description: 'Planets, rockets and galaxy decorations',
  },
  {
    name: 'Princess',
    emoji: '👑',
    description: 'A magical fairy-tale celebration',
  },
  {
    name: 'Jungle Safari',
    emoji: '🦁',
    description: 'Animals, greenery and safari fun',
  },
  {
    name: 'Unicorn',
    emoji: '🦄',
    description: 'Colorful, magical unicorn decorations',
  },
  {
    name: 'Dinosaur',
    emoji: '🦖',
    description: 'A prehistoric birthday adventure',
  },
  {
    name: 'Cars & Racing',
    emoji: '🏎️',
    description: 'Racing decorations and car activities',
  },
  {
    name: 'Under the Sea',
    emoji: '🧜',
    description: 'Ocean, mermaid and sea-life decorations',
  },
  {
    name: 'Custom Theme',
    emoji: '🎨',
    description: 'I have my own theme idea',
  },
  {
    name: 'Not decided',
    emoji: '💡',
    description: 'Suggest some themes for me',
  },
];

function CustomerEventsPage() {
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

  const [customThemeName, setCustomThemeName] = useState('');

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
    fetchEvents();
  }, []);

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

  const handleThemeSelect = (themeName: string) => {
    handleFieldChange('theme', themeName);

    if (themeName !== 'Custom Theme') {
      setCustomThemeName('');
    }
  };

  const handleOpenCreate = () => {
    setEditingEventId(null);
    setFormData(initialForm);
    setCustomThemeName('');
    setFormError('');
    setOpenForm(true);
  };

  const handleOpenEdit = (event: BirthdayEvent) => {
    const savedTheme = event.theme || '';

    const isStandardTheme = themeOptions.some(
      (theme) => theme.name === savedTheme,
    );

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
      theme: isStandardTheme
        ? savedTheme
        : savedTheme
          ? 'Custom Theme'
          : '',
      budget: event.budget,
      venueType: event.venueType,
      additionalRequirements: event.additionalRequirements,
      status: event.status === 'planning' ? 'planning' : 'draft',
    });

    setCustomThemeName(
      savedTheme && !isStandardTheme ? savedTheme : '',
    );

    setFormError('');
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    if (saving) return;

    setOpenForm(false);
    setEditingEventId(null);
    setFormData(initialForm);
    setCustomThemeName('');
    setFormError('');
  };

  const handleSaveEvent = async () => {
    setFormError('');

    if (!formData.birthdayPersonName?.trim()) {
      setFormError("Please enter the birthday person's name.");
      return;
    }

    if (
      formData.theme === 'Custom Theme' &&
      !customThemeName.trim()
    ) {
      setFormError('Please enter your custom birthday theme.');
      return;
    }

    try {
      setSaving(true);

      const payload: CreateEventPayload = {
        ...formData,
        theme:
          formData.theme === 'Custom Theme'
            ? customThemeName.trim()
            : formData.theme,
      };

      if (editingEventId) {
        await updateEvent(editingEventId, payload);
      } else {
        await createEvent(payload);
      }

      setOpenForm(false);
      setEditingEventId(null);
      setFormData(initialForm);
      setCustomThemeName('');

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
                  {/* Event Name and Status */}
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

                  {/* Event Date */}
                  <Box className="flex items-center gap-2 mb-3">
                    <CalendarMonth color="action" />

                    <Typography variant="body2">
                      {formatDate(event.eventDate)}
                      {event.eventTime && ` · ${event.eventTime}`}
                    </Typography>
                  </Box>

                  {/* Theme */}
                  {event.theme && (
                    <Box className="flex items-center gap-2 mb-3">
                      <Palette color="action" />

                      <Typography variant="body2">
                        Theme: {event.theme}
                      </Typography>
                    </Box>
                  )}

                  {/* Guest Count */}
                  {event.guestCount !== undefined && (
                    <Box className="flex items-center gap-2 mb-3">
                      <Groups color="action" />

                      <Typography variant="body2">
                        {event.guestCount} guests
                      </Typography>
                    </Box>
                  )}

                  {/* Venue */}
                  {event.venueAddress && (
                    <Box className="flex items-center gap-2 mb-3">
                      <LocationOn color="action" />

                      <Typography variant="body2">
                        {event.venueAddress}
                      </Typography>
                    </Box>
                  )}

                  {/* Budget */}
                  <Box className="mt-4 pt-3 border-t border-slate-200">
                    <Typography color="text.secondary" variant="body2">
                      Estimated Budget
                    </Typography>

                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                      {formatBudget(event.budget)}
                    </Typography>
                  </Box>

                  {/* Event Actions */}
                  {(event.status === 'draft' ||
                    event.status === 'planning') && (
                    <Box className="flex flex-wrap gap-2 mt-4">
                      {/* Edit */}
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<Edit />}
                        onClick={() => handleOpenEdit(event)}
                      >
                        Edit
                      </Button>

                      {/* Delete Draft */}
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

                      {/* Publish Private Event */}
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
            {formError && (
              <Alert severity="error">
                {formError}
              </Alert>
            )}

            {/* Birthday Person's Name */}
            <TextField
              label="Birthday Person's Name"
              fullWidth
              required
              value={formData.birthdayPersonName || ''}
              onChange={(e) =>
                handleFieldChange('birthdayPersonName', e.target.value)
              }
            />

            {/* Age */}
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

            {/* Event Date */}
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

            {/* Event Time */}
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

            {/* Venue Address */}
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

            {/* Venue Type */}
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

            {/* Guest Count */}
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
                Choose a Birthday Theme
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mb: 2 }}
              >
                Browse our themes and select the one you like. You can change
                it later.
              </Typography>

              <Grid container spacing={1.5}>
                {themeOptions.map((theme) => {
                  const isSelected = formData.theme === theme.name;

                  return (
                    <Grid
                      key={theme.name}
                      size={{ xs: 6, sm: 4 }}
                    >
                      <Card
                        onClick={() => handleThemeSelect(theme.name)}
                        sx={{
                          height: '100%',
                          cursor: 'pointer',
                          border: '2px solid',
                          borderColor: isSelected
                            ? 'primary.main'
                            : 'divider',
                          backgroundColor: isSelected
                            ? 'action.selected'
                            : 'background.paper',
                          transition: '0.2s',
                          '&:hover': {
                            borderColor: 'primary.main',
                            transform: 'translateY(-2px)',
                          },
                        }}
                      >
                        <CardContent
                          sx={{
                            textAlign: 'center',
                            p: 2,
                            '&:last-child': { pb: 2 },
                          }}
                        >
                          <Typography sx={{ fontSize: 36, mb: 1 }}>
                            {theme.emoji}
                          </Typography>

                          <Typography
                            variant="subtitle2"
                            sx={{ fontWeight: 700, mb: 0.5 }}
                          >
                            {theme.name}
                          </Typography>

                          <Typography
                            variant="caption"
                            color="text.secondary"
                          >
                            {theme.description}
                          </Typography>

                          {isSelected && (
                            <Box>
                              <Chip
                                label="Selected"
                                color="primary"
                                size="small"
                                sx={{ mt: 1 }}
                              />
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  );
                })}
              </Grid>

              {/* Custom Theme Input */}
              {formData.theme === 'Custom Theme' && (
                <TextField
                  label="Enter Your Custom Theme"
                  fullWidth
                  required
                  sx={{ mt: 2 }}
                  value={customThemeName}
                  onChange={(e) => setCustomThemeName(e.target.value)}
                  placeholder="Example: Cricket, Barbie, Harry Potter"
                />
              )}
            </Box>

            {/* Budget */}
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

            {/* Additional Requirements */}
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

        {/* Dialog Actions */}
        <DialogActions className="px-6 pb-4">
          <Button
            onClick={handleCloseForm}
            disabled={saving}
          >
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
