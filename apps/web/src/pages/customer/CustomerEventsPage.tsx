
import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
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
  Divider,
  IconButton,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material';

import {
  Close as CloseIcon,
  OpenInFull as OpenInFullIcon,
} from '@mui/icons-material';

import {
  createEvent,
  deleteEvent,
  getMyEvents,
  updateEvent,
  publishEvent,
  type BirthdayEvent,
  type CreateEventPayload,
  type EventOccasion,
} from '../../services/event.service';

import {
  createDirectBooking,
  getMyCustomerBookings,
  cancelDirectBooking,
  type DirectBooking,
} from '../../services/direct-booking.service';

import {
  createPaymentOrder,
  verifyPayment,
} from '../../services/payment.service';

interface SelectedThemePhoto {
  _id: string;
  title: string;
  mediaUrl: string;
  theme: string;
}

interface SelectedThemePackage {
  _id: string;
  customizationId: string;
  title: string;
  description?: string;
  category: string;
  occasion: string;
  theme?: string;
  mediaUrl: string;
  packagePrice: number;
  isCustomised?: boolean;
}

interface GalleryReturnState {
  formData: CreateEventPayload;
  editingEventId: string | null;
  selectedThemePhoto: SelectedThemePhoto | null;
}

interface GalleryNavigationState {
  selectedThemePhoto?: SelectedThemePhoto;
  selectedThemePackage?: SelectedThemePackage;
  returnState?: GalleryReturnState;
  openCreateEvent?: boolean;
  occasion?: EventOccasion;
}

interface EventFormState {
  occasion: EventOccasion;
  birthdayPersonName: string;
  age: string;
  eventDate: string;
  eventTime: string;
  venueAddress: string;
  guestCount: string;
  theme: string;
  venueType: 'indoor' | 'outdoor' | 'not-decided';
  additionalRequirements: string;
}

interface RazorpayCheckoutResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme?: { color?: string };
  handler: (response: RazorpayCheckoutResponse) => void | Promise<void>;
  modal?: { ondismiss?: () => void };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, handler: (response: unknown) => void) => void;
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

const initialFormData: EventFormState = {
  occasion: 'birthday',
  birthdayPersonName: '',
  age: '',
  eventDate: '',
  eventTime: '',
  venueAddress: '',
  guestCount: '',
  theme: '',
  venueType: 'not-decided',
  additionalRequirements: '',
};

const occasionOptions: { value: EventOccasion; label: string }[] = [
  { value: 'birthday', label: 'Birthday' },
  { value: 'wedding', label: 'Wedding' },
  { value: 'engagement', label: 'Engagement' },
  { value: 'anniversary', label: 'Anniversary' },
  { value: 'baby-shower', label: 'Baby Shower' },
  { value: 'graduation', label: 'Graduation' },
  { value: 'corporate-event', label: 'Corporate Event' },
  { value: 'other', label: 'Other' },
];

const loadRazorpayScript = async (): Promise<boolean> => {
  if (window.Razorpay) return true;

  return new Promise((resolve) => {
    const existingScript = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );

    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(true), {
        once: true,
      });
      existingScript.addEventListener('error', () => resolve(false), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

const unwrapResponse = (value: unknown): unknown => {
  let result = value;

  for (let i = 0; i < 5; i += 1) {
    if (result && typeof result === 'object' && 'data' in result) {
      result = (result as { data: unknown }).data;
    } else {
      break;
    }
  }

  return result;
};

const extractEvent = (value: unknown): BirthdayEvent => {
  const result = unwrapResponse(value) as Record<string, unknown>;

  if (result && 'event' in result) {
    return result.event as BirthdayEvent;
  }

  return result as unknown as BirthdayEvent;
};

const extractEvents = (value: unknown): BirthdayEvent[] => {
  const result = unwrapResponse(value);

  if (Array.isArray(result)) {
    return result as BirthdayEvent[];
  }

  if (result && typeof result === 'object' && 'events' in result) {
    return (result as { events: BirthdayEvent[] }).events;
  }

  return [];
};

const getErrorMessage = (error: unknown): string => {
  if (error && typeof error === 'object' && 'response' in error) {
    const response = (
      error as {
        response?: {
          data?: {
            message?: string;
            errors?: { message?: string }[];
          };
        };
      }
    ).response;

    return (
      response?.data?.message ||
      response?.data?.errors?.[0]?.message ||
      'Something went wrong. Please try again.'
    );
  }

  if (error instanceof Error) return error.message;

  return 'Something went wrong. Please try again.';
};

const getBookingEventId = (booking: DirectBooking): string => {
  if (typeof booking.eventId === 'string') {
    return booking.eventId;
  }

  return booking.eventId?._id || '';
};

const CustomerEventsPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const [events, setEvents] = useState<BirthdayEvent[]>([]);
  const [customerBookings, setCustomerBookings] = useState<DirectBooking[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');

  const [customEventDialogOpen, setCustomEventDialogOpen] = useState(false);
  const [packageBookingDialogOpen, setPackageBookingDialogOpen] = useState(false);

  const [customEventStep, setCustomEventStep] = useState<'details' | 'review'>(
    'details',
  );

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [publishingEventId, setPublishingEventId] = useState<string | null>(null);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<EventFormState>(initialFormData);

  const [selectedThemePhoto, setSelectedThemePhoto] =
    useState<SelectedThemePhoto | null>(null);

  const [selectedThemePackage, setSelectedThemePackage] =
    useState<SelectedThemePackage | null>(null);

  const [inspirationFiles, setInspirationFiles] = useState<File[]>([]);
  const [inspirationPreviews, setInspirationPreviews] = useState<string[]>([]);

  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [paymentInProgress, setPaymentInProgress] = useState(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  useEffect(() => {
    const previews = inspirationFiles.map((file) =>
      URL.createObjectURL(file),
    );

    setInspirationPreviews(previews);

    return () => {
      previews.forEach((preview) => URL.revokeObjectURL(preview));
    };
  }, [inspirationFiles]);

  const fetchEvents = async () => {
    try {
      const response = await getMyEvents();
      setEvents(extractEvents(response));
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const fetchCustomerBookings = async () => {
    try {
      const bookings = await getMyCustomerBookings();
      setCustomerBookings(bookings);
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    }
  };

  const refreshPageData = async () => {
    setLoading(true);
    setErrorMessage('');

    await Promise.all([
      fetchEvents(),
      fetchCustomerBookings(),
    ]);

    setLoading(false);
  };

  useEffect(() => {
    void refreshPageData();
  }, []);

  useEffect(() => {
    const state = location.state as GalleryNavigationState | null;

    if (!state) return;

    if (state.returnState) {
      const returned = state.returnState;

      setFormData({
        ...initialFormData,
        occasion: returned.formData.occasion || 'birthday',
        birthdayPersonName: returned.formData.birthdayPersonName || '',
        age:
          returned.formData.age !== undefined
            ? String(returned.formData.age)
            : '',
        eventDate: returned.formData.eventDate
          ? String(returned.formData.eventDate).slice(0, 10)
          : '',
        eventTime: returned.formData.eventTime || '',
        venueAddress: returned.formData.venueAddress || '',
        guestCount:
          returned.formData.guestCount !== undefined
            ? String(returned.formData.guestCount)
            : '',
        theme: returned.formData.theme || '',
        venueType: returned.formData.venueType || 'not-decided',
        additionalRequirements:
          returned.formData.additionalRequirements || '',
      });

      setEditingEventId(returned.editingEventId);
      setSelectedThemePhoto(returned.selectedThemePhoto);
      setCustomEventStep('details');
      setCustomEventDialogOpen(true);
    }

    if (state.selectedThemePhoto) {
      setSelectedThemePhoto(state.selectedThemePhoto);

      setFormData((previous) => ({
        ...previous,
        theme: state.selectedThemePhoto?.theme || previous.theme,
      }));
    }

    if (state.selectedThemePackage) {
      setSelectedThemePackage(state.selectedThemePackage);

      if (!state.selectedThemePhoto) {
        setSelectedThemePhoto({
          _id: state.selectedThemePackage._id,
          title: state.selectedThemePackage.title,
          mediaUrl: state.selectedThemePackage.mediaUrl,
          theme: state.selectedThemePackage.theme || '',
        });
      }

      setFormData((previous) => ({
        ...previous,
        occasion:
          (state.selectedThemePackage?.occasion as EventOccasion) ||
          previous.occasion,
        theme: state.selectedThemePackage?.theme || previous.theme,
      }));

      setPackageBookingDialogOpen(true);
      setCustomEventDialogOpen(false);
      setEditingEventId(null);
      setPendingBookingId(null);
      setInspirationFiles([]);
    } else if (state.openCreateEvent) {
      setSelectedThemePackage(null);
      setSelectedThemePhoto(null);
      setFormData({
        ...initialFormData,
        occasion: state.occasion || 'birthday',
      });
      setEditingEventId(null);
      setPendingBookingId(null);
      setInspirationFiles([]);
      setCustomEventStep('details');
      setPackageBookingDialogOpen(false);
      setCustomEventDialogOpen(true);
    }

    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.key]);

  const handleFieldChange = (
    field: keyof EventFormState,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleOpenCreate = () => {
    setFormData(initialFormData);
    setEditingEventId(null);
    setSelectedThemePhoto(null);
    setSelectedThemePackage(null);
    setPendingBookingId(null);
    setInspirationFiles([]);
    setCustomEventStep('details');
    setFormError('');
    setErrorMessage('');
    setSuccessMessage('');
    setPackageBookingDialogOpen(false);
    setCustomEventDialogOpen(true);
  };

  const handleOpenEdit = (event: BirthdayEvent) => {
    setFormData({
      occasion: event.occasion,
      birthdayPersonName: event.birthdayPersonName || '',
      age: event.age !== undefined ? String(event.age) : '',
      eventDate: event.eventDate
        ? String(event.eventDate).slice(0, 10)
        : '',
      eventTime: event.eventTime || '',
      venueAddress: event.venueAddress || '',
      guestCount:
        event.guestCount !== undefined
          ? String(event.guestCount)
          : '',
      theme: event.theme || '',
      venueType: event.venueType || 'not-decided',
      additionalRequirements: event.additionalRequirements || '',
    });

    setEditingEventId(event._id);
    setSelectedThemePackage(null);
    setPendingBookingId(null);
    setInspirationFiles([]);
    setCustomEventStep('details');

    if (event.themeImageId && event.themeImageUrl) {
      setSelectedThemePhoto({
        _id: String(event.themeImageId),
        title: event.theme || 'Selected theme',
        mediaUrl: event.themeImageUrl,
        theme: event.theme || '',
      });
    } else {
      setSelectedThemePhoto(null);
    }

    setFormError('');
    setPackageBookingDialogOpen(false);
    setCustomEventDialogOpen(true);
  };

  const handleCloseCustomEventDialog = () => {
    if (saving || paymentInProgress) return;
    setCustomEventDialogOpen(false);
    setCustomEventStep('details');
    setFormError('');
  };

  const handleClosePackageDialog = () => {
    if (saving || paymentInProgress) return;
    setPackageBookingDialogOpen(false);
    setFormError('');
  };

  const handleInspirationFilesChange = (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const selectedFiles = Array.from(event.target.files || []);
    event.target.value = '';

    if (selectedFiles.length === 0) return;

    const combinedFiles = [...inspirationFiles, ...selectedFiles];

    if (combinedFiles.length > 5) {
      setFormError('You can upload a maximum of 5 inspiration images.');
      return;
    }

    const invalidFile = selectedFiles.find(
      (file) =>
        !['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
    );

    if (invalidFile) {
      setFormError('Only JPG, PNG and WEBP images are allowed.');
      return;
    }

    const oversizedFile = selectedFiles.find(
      (file) => file.size > 10 * 1024 * 1024,
    );

    if (oversizedFile) {
      setFormError('Each inspiration image must be smaller than 10 MB.');
      return;
    }

    setFormError('');
    setInspirationFiles(combinedFiles);
  };

  const handleRemoveInspirationFile = (index: number) => {
    setInspirationFiles((previous) =>
      previous.filter((_, fileIndex) => fileIndex !== index),
    );
  };

  const validateForm = (packageBooking: boolean): string | null => {
    if (!formData.birthdayPersonName.trim()) {
      return 'Please enter the name of the person or event.';
    }

    if (!formData.eventDate) {
      return 'Please select the event date.';
    }

    const selectedDate = new Date(`${formData.eventDate}T00:00:00`);

    if (Number.isNaN(selectedDate.getTime())) {
      return 'Please enter a valid event date.';
    }

    if (packageBooking && selectedDate <= new Date()) {
      return 'Please select a future date for your package booking.';
    }

    if (!formData.eventTime.trim()) {
      return 'Please select the event time.';
    }

    if (!formData.venueAddress.trim()) {
      return 'Please enter the event venue address.';
    }

    if (!formData.guestCount || Number(formData.guestCount) < 1) {
      return 'Please enter a valid guest count.';
    }

    if (!formData.theme.trim()) {
      return 'Please select or enter an event theme.';
    }

    return null;
  };

  const getEventPayload = (): CreateEventPayload => ({
    occasion: formData.occasion,
    birthdayPersonName: formData.birthdayPersonName.trim(),
    ...(formData.age !== '' ? { age: Number(formData.age) } : {}),
    ...(formData.eventDate ? { eventDate: formData.eventDate } : {}),
    eventTime: formData.eventTime,
    venueAddress: formData.venueAddress.trim(),
    guestCount: Number(formData.guestCount),
    theme: formData.theme.trim(),
    ...(selectedThemePhoto?._id
      ? { themeImageId: selectedThemePhoto._id }
      : {}),
    venueType: formData.venueType,
    additionalRequirements: formData.additionalRequirements.trim(),
    status: 'draft',
  });

  const startRazorpayPayment = async (bookingId: string) => {
    setPaymentInProgress(true);
    setFormError('');
    setSuccessMessage('');

    try {
      const scriptLoaded = await loadRazorpayScript();

      if (!scriptLoaded || !window.Razorpay) {
        throw new Error(
          'Unable to load the payment gateway. Please try again.',
        );
      }

      const orderResponse = await createPaymentOrder(bookingId);
      const order = unwrapResponse(orderResponse) as Record<string, unknown>;

      const paymentOrder =
        'order' in order
          ? (order.order as Record<string, unknown>)
          : order;

      const orderId = String(
        paymentOrder.orderId || paymentOrder.id || '',
      );

      const keyId = String(
        paymentOrder.keyId || paymentOrder.key || '',
      );

      const amount = Number(paymentOrder.amount);
      const currency = String(paymentOrder.currency || 'INR');

      if (!orderId || !keyId || !Number.isFinite(amount) || amount <= 0) {
        throw new Error(
          'The payment order response is incomplete. Please check the payment API response.',
        );
      }

      const checkout = new window.Razorpay({
        key: keyId,
        amount,
        currency,
        name: 'Event Planning Marketplace',
        description: 'Payment for your customised event package',
        order_id: orderId,
        theme: { color: '#B84278' },
        handler: async (paymentResponse) => {
          try {
            const verificationResponse = await verifyPayment({
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            const verification = unwrapResponse(
              verificationResponse,
            ) as Record<string, unknown>;

            if (verification.success !== true) {
              throw new Error(
                String(
                  verification.message ||
                    'Payment verification could not be completed.',
                ),
              );
            }

            setPendingBookingId(null);
            setPaymentInProgress(false);
            setPackageBookingDialogOpen(false);
            setSelectedThemePackage(null);
            setSelectedThemePhoto(null);

            setSuccessMessage(
              'Payment successful! Your booking is confirmed and your event has been published.',
            );

            await refreshPageData();
          } catch (error) {
            setPaymentInProgress(false);
            setFormError(
              `Payment was received but verification needs attention: ${getErrorMessage(error)} Please contact support before attempting another payment.`,
            );
          }
        },
        modal: {
          ondismiss: () => {
            setPaymentInProgress(false);
            setFormError(
              'Payment was not completed. Your booking is still pending. You can close this window and complete payment later from My Events.',
            );
            void refreshPageData();
          },
        },
      });

      checkout.on('payment.failed', (response) => {
        const paymentFailure = response as {
          error?: {
            description?: string;
            reason?: string;
          };
        };

        setPaymentInProgress(false);

        setFormError(
          paymentFailure.error?.description ||
            paymentFailure.error?.reason ||
            'Payment failed. You can retry payment from My Events.',
        );

        void refreshPageData();
      });

      checkout.open();
    } catch (error) {
      setPaymentInProgress(false);
      setFormError(getErrorMessage(error));
    }
  };

  const handlePackageBooking = async () => {
    if (!selectedThemePackage?.customizationId) {
      throw new Error(
        'The customised package information is missing. Please select your package again.',
      );
    }

    let bookingId = pendingBookingId;

    if (!bookingId) {
      const eventResponse = await createEvent({
        ...getEventPayload(),
        status: 'draft',
      });

      const createdEvent = extractEvent(eventResponse);

      if (!createdEvent?._id) {
        throw new Error(
          'The event was created, but its ID was not returned by the server.',
        );
      }

      const booking = await createDirectBooking({
        customizationId: selectedThemePackage.customizationId,
        eventId: createdEvent._id,
      });

      if (!booking?._id) {
        throw new Error(
          'The booking was created, but its ID was not returned by the server.',
        );
      }

      bookingId = booking._id;
      setPendingBookingId(bookingId);
      await fetchCustomerBookings();
    }

    await startRazorpayPayment(bookingId);
  };

  const handleCustomEventSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError('');

    // First submission validates the details and opens the review step.
    if (customEventStep === 'details') {
      const validationError = validateForm(false);

      if (validationError) {
        setFormError(validationError);
        return;
      }

      setCustomEventStep('review');
      return;
    }

    // Saving happens only after the customer confirms the review.
    setErrorMessage('');
    setSuccessMessage('');

    try {
      setSaving(true);

      const payload = getEventPayload();

      if (editingEventId) {
        await updateEvent(
          editingEventId,
          payload,
          inspirationFiles,
        );

        setSuccessMessage('Your event has been updated successfully.');
      } else {
        await createEvent(payload, inspirationFiles);
        setSuccessMessage('Your custom event has been created successfully.');
      }

      setCustomEventDialogOpen(false);
      setCustomEventStep('details');
      setFormData(initialFormData);
      setSelectedThemePhoto(null);
      setSelectedThemePackage(null);
      setEditingEventId(null);
      setInspirationFiles([]);

      await fetchEvents();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handlePackageBookingSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError('');
    setErrorMessage('');
    setSuccessMessage('');

    const validationError = validateForm(true);

    if (validationError) {
      setFormError(validationError);
      return;
    }

    try {
      setSaving(true);
      await handlePackageBooking();
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const handleRetryPayment = async (booking: DirectBooking) => {
    setFormError('');
    setErrorMessage('');
    setSuccessMessage('');

    await startRazorpayPayment(booking._id);
  };

  const handleCancelBooking = async (booking: DirectBooking) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this unpaid booking? You will no longer be able to complete payment for this booking.',
    );

    if (!confirmed) return;

    try {
      setCancellingBookingId(booking._id);
      setErrorMessage('');
      setSuccessMessage('');

      await cancelDirectBooking(booking._id);

      setSuccessMessage('Your unpaid booking has been cancelled.');

      await refreshPageData();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setCancellingBookingId(null);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this event?',
    );

    if (!confirmed) return;

    try {
      setDeletingEventId(eventId);
      setErrorMessage('');

      await deleteEvent(eventId);

      setEvents((previous) =>
        previous.filter((event) => event._id !== eventId),
      );

      setSuccessMessage('Event deleted successfully.');
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setDeletingEventId(null);
    }
  };

  const handlePublishEvent = async (eventId: string) => {
    try {
      setPublishingEventId(eventId);
      setErrorMessage('');

      await publishEvent(eventId);

      setSuccessMessage('Your event has been published successfully.');

      await fetchEvents();
    } catch (error) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setPublishingEventId(null);
    }
  };

  const getPendingBooking = (eventId: string): DirectBooking | undefined => {
    return customerBookings.find((booking) => {
      const bookingStatus = booking.status;

      return (
        getBookingEventId(booking) === eventId &&
        (bookingStatus === 'pending-payment' ||
          bookingStatus === 'payment-failed')
      );
    });
  };

  const renderEventFields = (packageMode: boolean) => (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      <TextField
        select
        fullWidth
        label="Occasion"
        value={formData.occasion}
        onChange={(event) =>
          handleFieldChange('occasion', event.target.value)
        }
        required
        disabled={packageMode}
      >
        {occasionOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </TextField>

      <TextField
        fullWidth
        label="Person Name / Event Name"
        value={formData.birthdayPersonName}
        onChange={(event) =>
          handleFieldChange('birthdayPersonName', event.target.value)
        }
        required
      />

      {formData.occasion === 'birthday' && (
        <TextField
          fullWidth
          type="number"
          label="Age"
          value={formData.age}
          onChange={(event) =>
            handleFieldChange('age', event.target.value)
          }
          slotProps={{
            htmlInput: { min: 0, max: 120 },
          }}
        />
      )}

      <TextField
        fullWidth
        type="date"
        label="Event Date"
        value={formData.eventDate}
        onChange={(event) =>
          handleFieldChange('eventDate', event.target.value)
        }
        required
        slotProps={{
          inputLabel: { shrink: true },
          htmlInput: {
            min: packageMode
              ? new Date().toISOString().slice(0, 10)
              : undefined,
          },
        }}
      />

      <TextField
        fullWidth
        type="time"
        label="Event Time"
        value={formData.eventTime}
        onChange={(event) =>
          handleFieldChange('eventTime', event.target.value)
        }
        required
        slotProps={{
          inputLabel: { shrink: true },
        }}
      />

      <TextField
        fullWidth
        label="Venue Address"
        value={formData.venueAddress}
        onChange={(event) =>
          handleFieldChange('venueAddress', event.target.value)
        }
        required
        multiline
        minRows={2}
      />

      <TextField
        fullWidth
        type="number"
        label="Expected Guest Count"
        value={formData.guestCount}
        onChange={(event) =>
          handleFieldChange('guestCount', event.target.value)
        }
        required
        slotProps={{
          htmlInput: { min: 1, step: 1 },
        }}
      />

      <TextField
        fullWidth
        label="Theme"
        value={formData.theme}
        onChange={(event) =>
          handleFieldChange('theme', event.target.value)
        }
        required
        disabled={packageMode}
      />

      {!packageMode && (
        <>
          <TextField
            select
            fullWidth
            label="Venue Type"
            value={formData.venueType}
            onChange={(event) =>
              handleFieldChange('venueType', event.target.value)
            }
          >
            <MenuItem value="not-decided">Not decided</MenuItem>
            <MenuItem value="indoor">Indoor</MenuItem>
            <MenuItem value="outdoor">Outdoor</MenuItem>
          </TextField>

          <Box>
            <Typography
              sx={{
                fontWeight: 700,
                color: '#542044',
                mb: 0.5,
              }}
            >
              Inspiration Images
            </Typography>

            <Typography
              sx={{
                fontSize: 13,
                color: 'text.secondary',
                mb: 1.5,
              }}
            >
              Upload up to 5 images showing the decoration or event style
              you have in mind. JPG, PNG and WEBP files, maximum 10 MB each.
            </Typography>

            <Button
              component="label"
              variant="outlined"
              disabled={inspirationFiles.length >= 5}
              sx={{
                borderColor: '#A63D70',
                color: '#A63D70',
              }}
            >
              Add Inspiration Images
              <input
                hidden
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleInspirationFilesChange}
              />
            </Button>

            <Typography
              sx={{
                fontSize: 12,
                color: 'text.secondary',
                mt: 0.75,
              }}
            >
              {inspirationFiles.length} of 5 images selected
            </Typography>

            {inspirationPreviews.length > 0 && (
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                  gap: 1.5,
                  mt: 2,
                }}
              >
                {inspirationPreviews.map((preview, index) => (
                  <Box
                    key={`${preview}-${index}`}
                    sx={{
                      position: 'relative',
                      minWidth: 0,
                    }}
                  >
                    <Box
                      component="img"
                      src={preview}
                      alt={`Inspiration ${index + 1}`}
                      sx={{
                        width: '100%',
                        height: 105,
                        objectFit: 'cover',
                        borderRadius: 2,
                        border: '1px solid #F1DCE8',
                      }}
                    />

                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleRemoveInspirationFile(index)}
                      sx={{
                        minWidth: 0,
                        p: 0.25,
                        mt: 0.5,
                        fontSize: 12,
                      }}
                    >
                      Remove
                    </Button>
                  </Box>
                ))}
              </Box>
            )}
          </Box>
        </>
      )}

      <TextField
        fullWidth
        label="Additional Requirements"
        value={formData.additionalRequirements}
        onChange={(event) =>
          handleFieldChange(
            'additionalRequirements',
            event.target.value,
          )
        }
        multiline
        minRows={3}
      />
    </Box>
  );

  const renderReviewRow = (label: string, value: string) => (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 2,
        py: 1.2,
        borderBottom: '1px solid #F3E5ED',
      }}
    >
      <Typography
        sx={{
          fontSize: 13,
          fontWeight: 700,
          color: '#7B2D62',
          minWidth: '38%',
        }}
      >
        {label}
      </Typography>

      <Typography
        sx={{
          fontSize: 14,
          color: '#40313B',
          textAlign: 'right',
          overflowWrap: 'anywhere',
        }}
      >
        {value || 'Not provided'}
      </Typography>
    </Box>
  );

  const renderCustomEventReview = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Alert severity="info">
        Please review your event information before saving. You can go back
        to make changes if anything is incorrect.
      </Alert>

      <Box
        sx={{
          p: 2,
          border: '1px solid #F1DCE8',
          borderRadius: 2.5,
          bgcolor: '#FFFBFD',
        }}
      >
        <Typography
          sx={{
            fontWeight: 800,
            color: '#542044',
            fontSize: 17,
            mb: 1,
          }}
        >
          Event Information
        </Typography>

        {renderReviewRow(
          'Occasion',
          occasionOptions.find((item) => item.value === formData.occasion)?.label ||
            formData.occasion,
        )}

        {renderReviewRow('Person / Event Name', formData.birthdayPersonName)}

        {formData.occasion === 'birthday' &&
          renderReviewRow('Age', formData.age)}

        {renderReviewRow('Event Date', formData.eventDate)}

        {renderReviewRow('Event Time', formData.eventTime)}

        {renderReviewRow('Venue Address', formData.venueAddress)}

        {renderReviewRow('Expected Guests', formData.guestCount)}

        {renderReviewRow('Theme', formData.theme)}

        {renderReviewRow(
          'Venue Type',
          formData.venueType === 'not-decided'
            ? 'Not decided'
            : formData.venueType === 'indoor'
              ? 'Indoor'
              : 'Outdoor',
        )}

        {renderReviewRow(
          'Additional Requirements',
          formData.additionalRequirements,
        )}
      </Box>

      {selectedThemePhoto && (
        <Box>
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
              mb: 1,
            }}
          >
            Selected Theme Image
          </Typography>

          <Box
            component="img"
            src={selectedThemePhoto.mediaUrl}
            alt={selectedThemePhoto.title}
            sx={{
              width: '100%',
              maxHeight: 190,
              objectFit: 'cover',
              borderRadius: 2,
            }}
          />

          <Typography sx={{ mt: 0.75, fontSize: 13, color: 'text.secondary' }}>
            {selectedThemePhoto.title}
          </Typography>
        </Box>
      )}

      <Box>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 1.5,
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
            }}
          >
            Inspiration Images
          </Typography>

          <Chip
            size="small"
            label={`${inspirationFiles.length} of 5 selected`}
            sx={{
              bgcolor: '#FFF0F6',
              color: '#A63D70',
              fontWeight: 700,
            }}
          />
        </Box>

        {inspirationPreviews.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(2, minmax(0, 1fr))',
                sm: 'repeat(3, minmax(0, 1fr))',
              },
              gap: 1.5,
            }}
          >
            {inspirationPreviews.map((preview, index) => (
              <Box
                key={`${preview}-${index}`}
                sx={{
                  position: 'relative',
                  minWidth: 0,
                }}
              >
                <Box
                  component="img"
                  src={preview}
                  alt={`Inspiration image ${index + 1}`}
                  sx={{
                    width: '100%',
                    height: 125,
                    objectFit: 'cover',
                    borderRadius: 2,
                    border: '1px solid #F1DCE8',
                  }}
                />

                <IconButton
                  aria-label={`Remove inspiration image ${index + 1}`}
                  size="small"
                  onClick={() => handleRemoveInspirationFile(index)}
                  sx={{
                    position: 'absolute',
                    top: 6,
                    right: 6,
                    bgcolor: 'rgba(255,255,255,0.95)',
                    color: '#C62828',
                    '&:hover': {
                      bgcolor: '#fff',
                    },
                  }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>

                <Typography
                  sx={{
                    fontSize: 12,
                    color: 'text.secondary',
                    mt: 0.5,
                  }}
                >
                  Image {index + 1}
                </Typography>
              </Box>
            ))}
          </Box>
        ) : (
          <Box
            sx={{
              p: 2,
              border: '1px dashed #DDB8CB',
              borderRadius: 2,
              textAlign: 'center',
              bgcolor: '#FFFBFD',
            }}
          >
            <Typography sx={{ color: 'text.secondary', fontSize: 13 }}>
              No inspiration images selected.
            </Typography>
          </Box>
        )}

        <Button
          size="small"
          onClick={() => setCustomEventStep('details')}
          sx={{
            mt: 1.5,
            color: '#A63D70',
            fontWeight: 700,
          }}
        >
          Add or Change Images
        </Button>
      </Box>

      <Alert severity="success">
        Your event will be saved as a draft. You can publish it later when
        you are ready to request a quotation.
      </Alert>
    </Box>
  );

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1250, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'stretch', sm: 'center' },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 25, md: 32 },
              fontWeight: 800,
              color: '#542044',
            }}
          >
            My Events
          </Typography>

          <Typography sx={{ color: 'text.secondary', mt: 0.5 }}>
            Plan, manage and track your celebrations.
          </Typography>
        </Box>

        <Button
          variant="contained"
          onClick={handleOpenCreate}
          sx={{
            bgcolor: '#A63D70',
            borderRadius: 2,
            px: 3,
            py: 1.2,
            fontWeight: 700,
            '&:hover': { bgcolor: '#7B2D62' },
          }}
        >
          Create Event
        </Button>
      </Box>

      {errorMessage && (
        <Alert
          severity="error"
          sx={{ mb: 2 }}
          onClose={() => setErrorMessage('')}
        >
          {errorMessage}
        </Alert>
      )}

      {successMessage && (
        <Alert
          severity="success"
          sx={{ mb: 2 }}
          onClose={() => setSuccessMessage('')}
        >
          {successMessage}
        </Alert>
      )}

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress sx={{ color: '#A63D70' }} />
        </Box>
      ) : events.length === 0 ? (
        <Card
          sx={{
            textAlign: 'center',
            py: 7,
            borderRadius: 4,
            border: '1px solid #F1DCE8',
            boxShadow: 'none',
          }}
        >
          <CardContent>
            <Typography
              sx={{ fontSize: 21, fontWeight: 700, color: '#542044' }}
            >
              No events yet
            </Typography>

            <Typography sx={{ color: 'text.secondary', mt: 1, mb: 3 }}>
              Start planning your next celebration.
            </Typography>

            <Button
              variant="contained"
              onClick={handleOpenCreate}
              sx={{ bgcolor: '#A63D70' }}
            >
              Plan Your Event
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
            },
            gap: 2.5,
          }}
        >
          {events.map((event) => {
            const pendingBooking = getPendingBooking(event._id);
            const isPaymentPending = Boolean(pendingBooking);

            return (
              <Card
                key={event._id}
                sx={{
                  borderRadius: 3,
                  border: '1px solid #F1DCE8',
                  boxShadow: '0 4px 18px rgba(84,32,68,0.06)',
                }}
              >
                {event.themeImageUrl && (
                  <Box
                    component="img"
                    src={event.themeImageUrl}
                    alt={event.theme || 'Event theme'}
                    sx={{
                      width: '100%',
                      height: 190,
                      objectFit: 'cover',
                    }}
                  />
                )}

                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                      mb: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 19,
                        fontWeight: 750,
                        color: '#542044',
                      }}
                    >
                      {event.birthdayPersonName || 'My Event'}
                    </Typography>

                    <Chip
                      size="small"
                      label={
                        isPaymentPending
                          ? 'Payment Pending'
                          : event.status
                      }
                      color={isPaymentPending ? 'warning' : 'default'}
                      sx={{
                        textTransform: 'capitalize',
                        bgcolor: isPaymentPending
                          ? '#FFF3D6'
                          : event.status === 'confirmed'
                            ? '#E5F5E9'
                            : '#FFF0F5',
                        color: isPaymentPending
                          ? '#946200'
                          : event.status === 'confirmed'
                            ? '#247A3D'
                            : '#A63D70',
                      }}
                    />
                  </Box>

                  <Typography sx={{ color: 'text.secondary', mb: 0.5 }}>
                    {event.occasion.replaceAll('-', ' ')}
                  </Typography>

                  <Typography sx={{ fontSize: 14, mb: 0.5 }}>
                    <strong>Date:</strong>{' '}
                    {event.eventDate
                      ? new Date(event.eventDate).toLocaleDateString()
                      : 'Not selected'}
                  </Typography>

                  <Typography sx={{ fontSize: 14, mb: 0.5 }}>
                    <strong>Time:</strong> {event.eventTime || 'Not selected'}
                  </Typography>

                  <Typography sx={{ fontSize: 14, mb: 1 }}>
                    <strong>Venue:</strong>{' '}
                    {event.venueAddress || 'Not selected'}
                  </Typography>

                  {event.inspirationImages &&
                    event.inspirationImages.length > 0 && (
                      <Box sx={{ mb: 2 }}>
                        <Typography
                          sx={{
                            fontSize: 14,
                            fontWeight: 700,
                            color: '#542044',
                            mb: 1.5,
                          }}
                        >
                          Your inspiration images
                        </Typography>

                        <Box
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: {
                              xs: 'repeat(2, minmax(0, 1fr))',
                              sm: 'repeat(3, minmax(0, 1fr))',
                            },
                            gap: 1.5,
                          }}
                        >
                          {event.inspirationImages.map((image) => (
                            <Box
                              key={image.publicId}
                              onClick={() => setPreviewImage(image.mediaUrl)}
                              sx={{
                                position: 'relative',
                                height: 145,
                                borderRadius: 2,
                                overflow: 'hidden',
                                cursor: 'pointer',
                                bgcolor: '#F8EDF3',
                                '&:hover img': {
                                  transform: 'scale(1.06)',
                                },
                                '&:hover .expand-icon': {
                                  opacity: 1,
                                },
                              }}
                            >
                              <Box
                                component="img"
                                src={image.mediaUrl}
                                alt="Event inspiration"
                                sx={{
                                  width: '100%',
                                  height: '100%',
                                  objectFit: 'cover',
                                  transition: 'transform 0.25s ease',
                                }}
                              />

                              <IconButton
                                className="expand-icon"
                                aria-label="View image full screen"
                                size="small"
                                onClick={(clickEvent) => {
                                  clickEvent.stopPropagation();
                                  setPreviewImage(image.mediaUrl);
                                }}
                                sx={{
                                  position: 'absolute',
                                  right: 8,
                                  bottom: 8,
                                  bgcolor: 'rgba(0,0,0,0.65)',
                                  color: '#fff',
                                  opacity: { xs: 1, sm: 0 },
                                  '&:hover': {
                                    bgcolor: 'rgba(0,0,0,0.85)',
                                  },
                                }}
                              >
                                <OpenInFullIcon fontSize="small" />
                              </IconButton>
                            </Box>
                          ))}
                        </Box>
                      </Box>
                    )}

                  <Divider sx={{ my: 2 }} />

                  {isPaymentPending && pendingBooking ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      <Alert severity="warning">
                        Your event details are saved, but payment has not
                        been completed. Your booking is not confirmed yet.
                      </Alert>

                      <Typography sx={{ fontSize: 14 }}>
                        <strong>Amount due:</strong>{' '}
                        {pendingBooking.currency || 'INR'}{' '}
                        {Number(pendingBooking.amount).toLocaleString('en-IN')}
                      </Typography>

                      <Button
                        fullWidth
                        variant="contained"
                        disabled={paymentInProgress}
                        onClick={() => void handleRetryPayment(pendingBooking)}
                        sx={{
                          bgcolor: '#A63D70',
                          fontWeight: 700,
                          '&:hover': { bgcolor: '#7B2D62' },
                        }}
                      >
                        {paymentInProgress
                          ? <CircularProgress size={20} color="inherit" />
                          : 'Complete Payment'}
                      </Button>

                      <Button
                        fullWidth
                        variant="outlined"
                        color="error"
                        disabled={cancellingBookingId === pendingBooking._id}
                        onClick={() => void handleCancelBooking(pendingBooking)}
                      >
                        {cancellingBookingId === pendingBooking._id
                          ? 'Cancelling...'
                          : 'Cancel Booking'}
                      </Button>
                    </Box>
                  ) : (
                    <Box
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: 1,
                      }}
                    >
                      {(event.status === 'draft' ||
                        event.status === 'planning') && (
                        <>
                          <Button
                            size="small"
                            variant="outlined"
                            onClick={() => handleOpenEdit(event)}
                            sx={{ borderColor: '#A63D70', color: '#A63D70' }}
                          >
                            Edit
                          </Button>

                          {event.status === 'draft' && (
                            <Button
                              size="small"
                              variant="contained"
                              disabled={publishingEventId === event._id}
                              onClick={() => handlePublishEvent(event._id)}
                              sx={{ bgcolor: '#A63D70' }}
                            >
                              {publishingEventId === event._id
                                ? 'Publishing...'
                                : 'Publish'}
                            </Button>
                          )}

                          <Button
                            size="small"
                            color="error"
                            disabled={deletingEventId === event._id}
                            onClick={() => handleDeleteEvent(event._id)}
                          >
                            {deletingEventId === event._id
                              ? 'Deleting...'
                              : 'Delete'}
                          </Button>
                        </>
                      )}
                    </Box>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </Box>
      )}

      {/* CUSTOM EVENT CREATE / EDIT MODAL */}
      <Dialog
        open={customEventDialogOpen}
        onClose={handleCloseCustomEventDialog}
        fullWidth
        maxWidth="sm"
        scroll="paper"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              maxHeight: '76vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            },
          },
        }}
      >
        <Box
          component="form"
          onSubmit={handleCustomEventSubmit}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
            flex: '1 1 auto',
          }}
        >
          <DialogTitle
            sx={{
              color: '#542044',
              fontWeight: 800,
              fontSize: 22,
              pb: 1,
              px: { xs: 2, sm: 3 },
              pt: 2.5,
              flexShrink: 0,
            }}
          >
            {editingEventId
              ? customEventStep === 'review'
                ? 'Review Your Event Changes'
                : 'Edit Your Custom Event'
              : customEventStep === 'review'
                ? 'Review Your Custom Event'
                : 'Create Your Custom Event'}
          </DialogTitle>

          <DialogContent
            sx={{
              overflowY: 'auto',
              overflowX: 'hidden',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              '&::-webkit-scrollbar': {
                display: 'none',
                width: 0,
              },
              px: { xs: 2, sm: 3 },
              py: 2,
              flex: '1 1 auto',
              minHeight: 0,
            }}
          >
            {formError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setFormError('')}
              >
                {formError}
              </Alert>
            )}

            {customEventStep === 'details' ? (
              <>
                <Typography
                  sx={{
                    color: 'text.secondary',
                    fontSize: 14,
                    mb: 2.5,
                  }}
                >
                  Tell us about your celebration and upload inspiration images.
                  Our team can use these details to prepare a design and quotation.
                </Typography>

                {renderEventFields(false)}

                <Alert severity="info" sx={{ mt: 2 }}>
                  Complete your event details and continue to review everything
                  before saving.
                </Alert>
              </>
            ) : (
              renderCustomEventReview()
            )}
          </DialogContent>

          <DialogActions
            sx={{
              px: { xs: 2, sm: 3 },
              py: 2,
              flexShrink: 0,
              borderTop: '1px solid #F1DCE8',
              bgcolor: '#fff',
              justifyContent: 'space-between',
            }}
          >
            <Button
              onClick={
                customEventStep === 'review'
                  ? () => {
                      setCustomEventStep('details');
                      setFormError('');
                    }
                  : handleCloseCustomEventDialog
              }
              disabled={saving}
              sx={{ color: '#7B2D62' }}
            >
              {customEventStep === 'review' ? 'Back to Edit' : 'Cancel'}
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving}
              sx={{
                bgcolor: '#A63D70',
                px: 3,
                fontWeight: 700,
                '&:hover': {
                  bgcolor: '#7B2D62',
                },
              }}
            >
              {saving ? (
                <CircularProgress size={22} color="inherit" />
              ) : customEventStep === 'review' ? (
                editingEventId ? 'Save Changes' : 'Save Custom Event'
              ) : (
                'Continue to Review'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* READY-MADE PACKAGE BOOKING MODAL */}
      
      {/* READY-MADE PACKAGE BOOKING MODAL */}
      <Dialog
        open={packageBookingDialogOpen}
        onClose={handleClosePackageDialog}
        fullWidth
        maxWidth="sm"
        scroll="paper"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              maxHeight: '76vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
            },
          },
        }}
      >
        <Box
          component="form"
          onSubmit={handlePackageBookingSubmit}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            minHeight: 0,
            overflow: 'hidden',
            flex: '1 1 auto',
          }}
        >
          <DialogTitle
            sx={{
              color: '#542044',
              fontWeight: 800,
              fontSize: 22,
              pb: 1,
              flexShrink: 0,
            }}
          >
            Complete Your Package Booking
          </DialogTitle>

          <DialogContent
            sx={{
              overflowY: 'auto',
              overflowX: 'hidden',
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              '&::-webkit-scrollbar': {
                display: 'none',
                width: 0,
              },
              px: { xs: 2, sm: 3 },
              py: 2,
              flex: '1 1 auto',
              minHeight: 0,
            }}
          >
            {selectedThemePackage && (
              <Card
                variant="outlined"
                sx={{
                  mb: 2.5,
                  borderRadius: 2,
                  borderColor: '#E8C5D8',
                  overflow: 'hidden',
                }}
              >
                {selectedThemePackage.mediaUrl && (
                  <Box
                    component="img"
                    src={selectedThemePackage.mediaUrl}
                    alt={selectedThemePackage.title}
                    sx={{
                      width: '100%',
                      height: 150,
                      objectFit: 'cover',
                    }}
                  />
                )}

                <CardContent>
                  <Typography sx={{ fontWeight: 750, color: '#542044' }}>
                    {selectedThemePackage.title}
                  </Typography>

                  {selectedThemePackage.description && (
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: 'text.secondary',
                        mt: 0.5,
                      }}
                    >
                      {selectedThemePackage.description}
                    </Typography>
                  )}

                  <Typography
                    sx={{
                      color: '#A63D70',
                      fontWeight: 750,
                      mt: 1,
                    }}
                  >
                    Package total: ₹
                    {selectedThemePackage.packagePrice.toLocaleString('en-IN')}
                  </Typography>
                </CardContent>
              </Card>
            )}

            {formError && (
              <Alert
                severity="error"
                sx={{ mb: 2 }}
                onClose={() => setFormError('')}
              >
                {formError}
              </Alert>
            )}

            {pendingBookingId && (
              <Alert severity="info" sx={{ mb: 2 }}>
                Your event and booking have been saved. Complete payment
                to confirm your booking.
              </Alert>
            )}

            {renderEventFields(true)}

            <Alert severity="info" sx={{ mt: 2 }}>
              This is a ready-made package booking. No inspiration images
              or quotation request are required. Your booking will be
              confirmed after successful payment.
            </Alert>
          </DialogContent>

          <DialogActions
            sx={{
              px: 3,
              py: 2,
              flexShrink: 0,
              borderTop: '1px solid #F1DCE8',
              bgcolor: '#fff',
            }}
          >
            <Button
              onClick={handleClosePackageDialog}
              disabled={saving || paymentInProgress}
              sx={{ color: '#7B2D62' }}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              variant="contained"
              disabled={saving || paymentInProgress}
              sx={{
                bgcolor: '#A63D70',
                px: 3,
                fontWeight: 700,
                '&:hover': { bgcolor: '#7B2D62' },
              }}
            >
              {saving || paymentInProgress ? (
                <CircularProgress size={22} color="inherit" />
              ) : pendingBookingId ? (
                'Retry Payment'
              ) : (
                'Book Now & Pay'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* FULL-SCREEN INSPIRATION IMAGE PREVIEW */}
      <Dialog
        open={Boolean(previewImage)}
        onClose={() => setPreviewImage(null)}
        maxWidth={false}
        fullWidth
        slotProps={{
          paper: {
            sx: {
              bgcolor: '#171217',
              borderRadius: 2,
              width: '95vw',
              maxWidth: '1200px',
              maxHeight: '95vh',
              m: 1,
              overflow: 'hidden',
            },
          },
        }}
      >
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: '50vh',
            bgcolor: '#171217',
          }}
        >
          <IconButton
            aria-label="Close image preview"
            onClick={() => setPreviewImage(null)}
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 2,
              bgcolor: 'rgba(255,255,255,0.15)',
              color: '#fff',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.3)',
              },
            }}
          >
            <CloseIcon />
          </IconButton>

          {previewImage && (
            <Box
              component="img"
              src={previewImage}
              alt="Full-size event inspiration"
              sx={{
                display: 'block',
                width: '100%',
                maxWidth: '100%',
                maxHeight: '85vh',
                objectFit: 'contain',
              }}
            />
          )}
        </Box>
      </Dialog>
    </Box>
  );
};

export default CustomerEventsPage;
