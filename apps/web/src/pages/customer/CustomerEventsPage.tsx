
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
  getCustomerPackageCustomization,
  type CustomerPackageCustomization,
} from '../../services/organizer-gallery.service';

import {
  createEvent,
  deleteEvent,
  getMyEvents,
  updateEvent,
  publishEvent,
  type BirthdayEvent,
  type CreateEventPayload,
  type EventOccasion,
  type DuplicateEventInfo,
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

interface SelectedThemePackageItem {
  _id?: string;
  sourceItemId?: string;
  serviceId?: string;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  isIncluded: boolean;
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
  packageItems?: SelectedThemePackageItem[];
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
  eventTime: '18:00',
  venueAddress: '',
  theme: '',
  venueType: 'not-decided',
  additionalRequirements: '',
};

interface RequestedQuotationService {
  serviceType:
  | 'party-host'
  | 'tattoo-artist'
  | 'dj'
  | 'mehendi-artist'
  | 'magician'
  | 'mascot'
  | 'balloon-decoration'
  | 'theme-character';
  quantity?: number;
  crowdCount?: number;
  speakerCount?: number;
  notes?: string;
}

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

const hourOptions = Array.from({ length: 12 }, (_, index) =>
  String(index + 1).padStart(2, '0'),
);

const minuteOptions = Array.from({ length: 12 }, (_, index) =>
  String(index * 5).padStart(2, '0'),
);

const parseEventTime = (value: string) => {
  if (!value) {
    return { hour: '06', minute: '00', period: 'PM' };
  }

  const [hourPart = '18', minutePart = '00'] = value.split(':');
  const hourNumber = Number(hourPart);

  if (!Number.isFinite(hourNumber)) {
    return { hour: '06', minute: '00', period: 'PM' };
  }

  const period = hourNumber >= 12 ? 'PM' : 'AM';
  const displayHour = hourNumber % 12 || 12;

  return {
    hour: String(displayHour).padStart(2, '0'),
    minute: String(minutePart).padStart(2, '0'),
    period,
  };
};

const formatEventTime = (
  hour: string,
  minute: string,
  period: string,
) => {
  let hourNumber = Number(hour);

  if (period === 'AM' && hourNumber === 12) {
    hourNumber = 0;
  } else if (period === 'PM' && hourNumber !== 12) {
    hourNumber += 12;
  }

  return `${String(hourNumber).padStart(2, '0')}:${minute}`;
};

const formatDisplayTime = (value: string) => {
  if (!value) return '';

  const parsed = parseEventTime(value);
  return `${parsed.hour}:${parsed.minute} ${parsed.period}`;
};

const formatPrice = (value: number) =>
  Number(value || 0).toLocaleString('en-IN');

const normalizeText = (value?: string | null) =>
  (value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();

const getDateKey = (value?: string | Date | null) => {
  if (!value) return '';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return '';

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};

const EventTimeField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const selected = parseEventTime(value);

  const updateTime = (
    hour: string,
    minute: string,
    period: string,
  ) => {
    onChange(formatEventTime(hour, minute, period));
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      bgcolor: '#FFFBFD',
    },
    '& .MuiInputLabel-root': {
      color: '#7B2D62',
    },
  };

  return (
    <Box>
      <Typography
        sx={{
          fontSize: 14,
          fontWeight: 700,
          color: '#542044',
          mb: 1,
        }}
      >
        Event Time *
      </Typography>

      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 0.9fr',
          gap: 1,
        }}
      >
        <TextField
          select
          fullWidth
          label="Hour"
          value={selected.hour}
          onChange={(event) =>
            updateTime(
              event.target.value,
              selected.minute,
              selected.period,
            )
          }
          sx={fieldSx}
        >
          {hourOptions.map((hour) => (
            <MenuItem key={hour} value={hour}>
              {hour}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth
          label="Minute"
          value={selected.minute}
          onChange={(event) =>
            updateTime(
              selected.hour,
              event.target.value,
              selected.period,
            )
          }
          sx={fieldSx}
        >
          {minuteOptions.map((minute) => (
            <MenuItem key={minute} value={minute}>
              {minute}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth
          label="AM / PM"
          value={selected.period}
          onChange={(event) =>
            updateTime(
              selected.hour,
              selected.minute,
              event.target.value,
            )
          }
          sx={fieldSx}
        >
          <MenuItem value="AM">AM</MenuItem>
          <MenuItem value="PM">PM</MenuItem>
        </TextField>
      </Box>

      <Typography
        sx={{
          mt: 0.75,
          fontSize: 12,
          color: 'text.secondary',
        }}
      >
        Select when your decoration should be ready for the event.
      </Typography>
    </Box>
  );
};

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
  const [publishErrorDialog, setPublishErrorDialog] = useState('');
  const [requestedServices, setRequestedServices] = useState<RequestedQuotationService[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [formError, setFormError] = useState('');
  const [bookingCustomizations, setBookingCustomizations] = useState<Record<string, CustomerPackageCustomization>>({});

  const [customEventDialogOpen, setCustomEventDialogOpen] = useState(false);
  const [packageBookingDialogOpen, setPackageBookingDialogOpen] = useState(false);

  const [customEventStep, setCustomEventStep] = useState<'details' | 'review'>('details',);

  const [packageBookingStep, setPackageBookingStep] = useState<'details' | 'review'>('details');

  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [deletingEventId, setDeletingEventId] = useState<string | null>(null);
  const [publishingEventId, setPublishingEventId] = useState<string | null>(null);
  const [cancellingBookingId, setCancellingBookingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<EventFormState>(initialFormData);

  const [selectedThemePhoto, setSelectedThemePhoto] = useState<SelectedThemePhoto | null>(null);

  const [selectedThemePackage, setSelectedThemePackage] = useState<SelectedThemePackage | null>(null);

  const [inspirationFiles, setInspirationFiles] = useState<File[]>([]);
  const [inspirationPreviews, setInspirationPreviews] = useState<string[]>([]);

  const [pendingBookingId, setPendingBookingId] = useState<string | null>(null);
  const [paymentInProgress, setPaymentInProgress] = useState(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const [duplicateEvent, setDuplicateEvent] = useState<DuplicateEventInfo | null>(null);

  const [duplicatePublishEventId, setDuplicatePublishEventId] = useState<string | null>(null);

  const [duplicatePublishMessage, setDuplicatePublishMessage] = useState('');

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

      const confirmedBookings = bookings.filter(
        (booking) => booking.status === 'confirmed',
      );

      const results = await Promise.all(
        confirmedBookings.map(async (booking) => {
          try {
            const customization =
              await getCustomerPackageCustomization(
                booking.customizationId,
              );

            return {
              bookingId: booking._id,
              customization,
            };
          } catch {
            return null;
          }
        }),
      );

      const customizationMap: Record<
        string,
        CustomerPackageCustomization
      > = {};

      results.forEach((result) => {
        if (result) {
          customizationMap[result.bookingId] = result.customization;
        }
      });

      setBookingCustomizations(customizationMap);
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
      setPackageBookingStep('details');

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
      setPackageBookingStep('details');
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
    setPackageBookingStep('details');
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
    setPackageBookingStep('details');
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
    theme: formData.theme.trim(),
    ...(selectedThemePhoto?._id
      ? { themeImageId: selectedThemePhoto._id }
      : {}),
    venueType: formData.venueType,
    additionalRequirements: formData.additionalRequirements.trim(),
    requestedServices,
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
            setPackageBookingStep('details');
            setSelectedThemePackage(null);
            setSelectedThemePhoto(null);

            await refreshPageData();

            setSuccessMessage(
              'Team details will be updated shortly for your event so that you can contact them directly regarding your events.',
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

  // Reuse a customer's existing event when person, date and venue match.
  const findMatchingCustomerEvent = (): BirthdayEvent | undefined => {
    const personName = normalizeText(formData.birthdayPersonName);
    const eventDate = getDateKey(formData.eventDate);
    const venueAddress = normalizeText(formData.venueAddress);
    const selectedTheme = normalizeText(formData.theme);

    if (!personName || !eventDate || !venueAddress || !selectedTheme) {
      return undefined;
    }

    return events.find((event) => (
      normalizeText(event.birthdayPersonName) === personName &&
      getDateKey(event.eventDate) === eventDate &&
      normalizeText(event.venueAddress) === venueAddress &&
      normalizeText(event.theme) === selectedTheme
    ));
  };

  const findMatchingPackageEvent = (): BirthdayEvent | undefined => {
    const personName = normalizeText(formData.birthdayPersonName);
    const eventDate = getDateKey(formData.eventDate);
    const venueAddress = normalizeText(formData.venueAddress);

    if (!personName || !eventDate || !venueAddress) {
      return undefined;
    }

    return events.find(
      (event) =>
        normalizeText(event.birthdayPersonName) === personName &&
        getDateKey(event.eventDate) === eventDate &&
        normalizeText(event.venueAddress) === venueAddress,
    );
  };

  const handlePackageBooking = async () => {
    if (!selectedThemePackage?.customizationId) {
      throw new Error(
        'The customised package information is missing. Please select your package again.',
      );
    }

    // Reuse an event with matching person, date and venue.
    // Theme is intentionally excluded from package booking matching.
    let matchingEvent = findMatchingPackageEvent();

    let bookingId = pendingBookingId;

    if (!bookingId) {
      let eventId = matchingEvent?._id;

      // If no matching event exists, create a draft event automatically.
      if (!eventId) {
        const eventResponse = await createEvent({
          ...getEventPayload(),
          status: 'draft',
        });

        const createdEvent = extractEvent(eventResponse);

        if (!createdEvent?._id) {
          throw new Error(
            'The event could not be created. Please try again.',
          );
        }

        eventId = createdEvent._id;

        await fetchEvents();
      }

      // Backend checks for an existing booking for the same original
      // package, customer, person, date and venue.
      const bookingResult = await createDirectBooking({
        customizationId: selectedThemePackage.customizationId,
        eventId,
      });

      const booking = bookingResult.booking;

      if (!booking?._id) {
        throw new Error(
          'The booking response did not contain a valid booking ID.',
        );
      }

      // Never charge again if payment has already been captured.
      if (
        bookingResult.alreadyPaid ||
        bookingResult.paymentStatus === 'captured'
      ) {
        setPendingBookingId(null);
        setPackageBookingDialogOpen(false);
        setPackageBookingStep('details');
        setSelectedThemePackage(null);
        setSelectedThemePhoto(null);

        setSuccessMessage(
          bookingResult.message ||
          'Payment for this package and event has already been completed. No additional payment is required.',
        );

        await refreshPageData();
        return;
      }

      bookingId = booking._id;
      setPendingBookingId(bookingId);

      await fetchCustomerBookings();
    }

    // Start or retry payment using the existing booking.
    await startRazorpayPayment(bookingId);
  };

  const showDuplicateEventModal = (event: BirthdayEvent) => {
    setDuplicateEvent(event as unknown as DuplicateEventInfo);
    setCustomEventDialogOpen(false);
    setCustomEventStep('details');
    setFormError('');
  };

  const handleCustomEventSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError('');

    if (customEventStep === 'details') {
      const validationError = validateForm(false);

      if (validationError) {
        setFormError(validationError);
        return;
      }

      if (!editingEventId && inspirationFiles.length === 0) {
        setFormError(
          'Please upload at least one event photo before continuing.',
        );
        return;
      }

      setCustomEventStep('review');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

    // Do not create another event if person, date and venue already match.
    if (!editingEventId) {
      const existingEvent = findMatchingCustomerEvent();

      if (existingEvent) {
        setCustomEventDialogOpen(false);
        setPublishErrorDialog(
          'An event with the same person, date and venue already exists. Please use your existing event instead of creating another.',
        );
        return;
      }
    }

    try {
      setSaving(true);

      const payload = {
        ...getEventPayload(),
        requestedServices,
      };

      if (editingEventId) {
        await updateEvent(
          editingEventId,
          payload,
          inspirationFiles,
        );

        setSuccessMessage(
          'Your event has been updated successfully.',
        );
      } else {
        if (inspirationFiles.length === 0) {
          setFormError(
            'Please upload at least one event photo before creating your event.',
          );
          setCustomEventStep('details');
          return;
        }

        await createEvent(payload, inspirationFiles);

        setSuccessMessage(
          'Your custom event has been created successfully.',
        );
      }

      setCustomEventDialogOpen(false);
      setCustomEventStep('details');
      setFormData(initialFormData);
      setSelectedThemePhoto(null);
      setSelectedThemePackage(null);
      setEditingEventId(null);
      setInspirationFiles([]);
      setRequestedServices([]);

      await fetchEvents();
    } catch (error) {
      const message = getErrorMessage(error);
      const normalizedMessage = message.toLowerCase();

      if (
        normalizedMessage.includes('already exists') ||
        normalizedMessage.includes('same person') ||
        normalizedMessage.includes('same date') ||
        normalizedMessage.includes('same venue')
      ) {
        setCustomEventDialogOpen(false);
        setPublishErrorDialog(message);
        await fetchEvents();
        return;
      }

      setFormError(message);
    } finally {
      setSaving(false);
    }
  };

  const handlePackageBookingSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    setFormError('');

    if (packageBookingStep === 'details') {
      const validationError = validateForm(true);

      if (validationError) {
        setFormError(validationError);
        return;
      }

      setPackageBookingStep('review');
      return;
    }

    setErrorMessage('');
    setSuccessMessage('');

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

  const handlePublishEvent = async (
    eventId: string,
    confirmDuplicate = false,
  ) => {
    try {
      setPublishingEventId(eventId);
      setErrorMessage('');
      setPublishErrorDialog('');

      const response = await publishEvent(eventId, confirmDuplicate);

      if (response.requiresConfirmation) {
        setDuplicateEvent(response.data.duplicate ?? null);
        setDuplicatePublishEventId(eventId);
        setDuplicatePublishMessage(response.message);
        return;
      }

      setDuplicateEvent(null);
      setDuplicatePublishEventId(null);
      setDuplicatePublishMessage('');

      setSuccessMessage(
        response.message || 'Your event has been published successfully.',
      );

      await fetchEvents();
    } catch (error: unknown) {
      setErrorMessage(getErrorMessage(error));
    } finally {
      setPublishingEventId(null);
    }
  };

  const handleConfirmDuplicatePublish = async () => {
    if (!duplicatePublishEventId) return;

    await handlePublishEvent(duplicatePublishEventId, true);
  };

  const handleCancelDuplicatePublish = () => {
    setDuplicateEvent(null);
    setDuplicatePublishEventId(null);
    setDuplicatePublishMessage('');
  };

  const getPendingBooking = (
    eventId: string,
  ): DirectBooking | undefined => {
    return customerBookings.find((booking) => {
      const bookingStatus = booking.status;

      return (
        getBookingEventId(booking) === eventId &&
        (bookingStatus === 'pending-payment' ||
          bookingStatus === 'payment-failed')
      );
    });
  };

  const renderEventFields = (packageMode: boolean) => {
    const quotationServiceOptions = [
      {
        value: 'party-host',
        label: 'Party Host / Games Host',
        field: 'quantity',
        fieldLabel: 'Number of Hosts',
      },
      {
        value: 'tattoo-artist',
        label: 'Tattoo Artist',
        field: 'crowdCount',
        fieldLabel: 'Expected Crowd Count',
      },
      {
        value: 'dj',
        label: 'DJ',
        field: 'speakerCount',
        fieldLabel: 'Number of Speakers',
      },
      {
        value: 'mehendi-artist',
        label: 'Mehendi Artist',
        field: 'crowdCount',
        fieldLabel: 'Expected Crowd Count',
      },
      {
        value: 'magician',
        label: 'Magician',
        field: 'quantity',
        fieldLabel: 'Number of Magicians',
      },
      {
        value: 'mascot',
        label: 'Mascot',
        field: 'quantity',
        fieldLabel: 'Number of Mascots',
      },
      {
        value: 'balloon-decoration',
        label: 'Balloon Decoration',
        field: 'quantity',
        fieldLabel: 'Number of Baloons',
      },
      {
        value: 'theme-character',
        label: 'Theme Characters',
        field: 'quantity',
        fieldLabel: 'Number of Characters',
      },
    ] as const;

    const toggleQuotationService = (
      serviceType: RequestedQuotationService['serviceType'],
    ) => {
      setRequestedServices((previous) => {
        const alreadySelected = previous.some(
          (service) => service.serviceType === serviceType,
        );

        if (alreadySelected) {
          return previous.filter(
            (service) => service.serviceType !== serviceType,
          );
        }

        return [
          ...previous,
          {
            serviceType,
            ...(serviceType === 'dj'
              ? { speakerCount: 1 }
              : serviceType === 'tattoo-artist' ||
                serviceType === 'mehendi-artist'
                ? { crowdCount: 1 }
                : { quantity: 1 }),
          },
        ];
      });
    };

    const updateQuotationService = (
      serviceType: RequestedQuotationService['serviceType'],
      field: 'quantity' | 'crowdCount' | 'speakerCount',
      value: number,
    ) => {
      setRequestedServices((previous) =>
        previous.map((service) =>
          service.serviceType === serviceType
            ? { ...service, [field]: value }
            : service,
        ),
      );
    };

    return (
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

        <EventTimeField
          value={formData.eventTime}
          onChange={(value) => handleFieldChange('eventTime', value)}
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

            {/* INSPIRATION IMAGES */}
            <Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  color: '#542044',
                  mb: 0.5,
                }}
              >
                Upload Your Decoration Reference Images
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
                        onClick={() =>
                          handleRemoveInspirationFile(index)
                        }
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

            {/* SERVICES REQUIRED FOR QUOTATION */}
            <Box
              sx={{
                mt: 1,
                p: 2,
                border: '1px solid #E8C5D8',
                borderRadius: 2.5,
                bgcolor: '#FFFBFD',
              }}
            >
              <Typography
                sx={{
                  fontSize: 17,
                  fontWeight: 800,
                  color: '#542044',
                  mb: 0.5,
                }}
              >
                Services You Need
              </Typography>

              <Typography
                sx={{
                  fontSize: 13,
                  color: 'text.secondary',
                  mb: 2,
                }}
              >
                Select all the additional services you need for your
                celebration. Our team will prepare a quotation based on
                your requirements.
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.5,
                }}
              >
                {quotationServiceOptions.map((option) => {
                  const selectedService = requestedServices.find(
                    (service) => service.serviceType === option.value,
                  );

                  const isSelected = Boolean(selectedService);

                  return (
                    <Box
                      key={option.value}
                      sx={{
                        border: '1px solid',
                        borderColor: isSelected
                          ? '#A63D70'
                          : '#EADCE4',
                        borderRadius: 2,
                        p: 1.5,
                        bgcolor: isSelected ? '#FFF4F9' : '#FFFFFF',
                        transition: 'all 0.2s ease',
                      }}
                    >
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 700,
                            color: '#542044',
                            fontSize: 14,
                          }}
                        >
                          {option.label}
                        </Typography>

                        <Button
                          size="small"
                          variant={isSelected ? 'contained' : 'outlined'}
                          onClick={() =>
                            toggleQuotationService(option.value)
                          }
                          sx={{
                            minWidth: 85,
                            textTransform: 'none',
                            fontWeight: 700,
                            bgcolor: isSelected ? '#D32F2F' : 'transparent',
                            borderColor: isSelected ? '#D32F2F' : '#A63D70',
                            color: isSelected ? '#FFFFFF' : '#A63D70',
                            '&:hover': {
                              bgcolor: isSelected ? '#B71C1C' : '#FFF0F5',
                              borderColor: isSelected ? '#B71C1C' : '#7B2D62',
                            },
                          }}
                        >
                          {isSelected ? 'Remove' : 'Add'}
                        </Button>
                      </Box>

                      {selectedService && (
                        <TextField
                          fullWidth
                          type="number"
                          size="small"
                          label={option.fieldLabel}
                          value={selectedService[option.field]}
                          onChange={(event) => {
                            const value = Number(event.target.value);

                            if (
                              event.target.value === '' ||
                              !Number.isFinite(value) ||
                              value < 1
                            ) {
                              return;
                            }

                            updateQuotationService(
                              option.value,
                              option.field,
                              value,
                            );
                          }}
                          slotProps={{
                            htmlInput: {
                              min: 1,
                              step: 1,
                            },
                          }}
                          sx={{ mt: 1.5 }}
                        />
                      )}
                    </Box>
                  );
                })}
              </Box>

              <Typography
                sx={{
                  mt: 1.5,
                  fontSize: 12,
                  color: 'text.secondary',
                }}
              >
                {requestedServices.length} service(s) selected for quotation.
              </Typography>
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
  };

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

  const renderPackageItems = () => {
    const items = selectedThemePackage?.packageItems || [];

    if (items.length === 0) {
      return (
        <Alert severity="info">
          Package item details are not available in this booking preview.
          The saved package price will still be used for payment.
        </Alert>
      );
    }

    return (
      <Box
        sx={{
          border: '1px solid #F1DCE8',
          borderRadius: 2.5,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            px: 2,
            py: 1.5,
            bgcolor: '#FFF4F8',
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
            }}
          >
            Items included in your package
          </Typography>
        </Box>

        <Box sx={{ p: 2 }}>
          {items.map((item, index) => {
            const lineTotal =
              Number(item.quantity || 0) * Number(item.unitPrice || 0);

            return (
              <Box
                key={item._id || `${item.itemName}-${index}`}
                sx={{
                  py: 1.4,
                  borderBottom:
                    index === items.length - 1
                      ? 'none'
                      : '1px solid #F3E5ED',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    gap: 2,
                  }}
                >
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 700,
                        color: '#542044',
                      }}
                    >
                      {item.itemName}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        color: 'text.secondary',
                        mt: 0.5,
                      }}
                    >
                      Quantity: {item.quantity} {item.unit}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 12,
                        color: 'text.secondary',
                      }}
                    >
                      ₹{formatPrice(item.unitPrice)} per {item.unit}
                    </Typography>
                  </Box>

                  <Box sx={{ textAlign: 'right', flexShrink: 0 }}>
                    <Typography
                      sx={{
                        fontSize: 14,
                        fontWeight: 750,
                        color: '#542044',
                      }}
                    >
                      ₹{formatPrice(lineTotal)}
                    </Typography>

                    <Chip
                      size="small"
                      label={item.isIncluded ? 'Included' : 'Optional'}
                      sx={{
                        mt: 0.5,
                        height: 22,
                        fontSize: 11,
                        bgcolor: item.isIncluded ? '#EAF6EC' : '#FFF3E0',
                        color: item.isIncluded ? '#247A3D' : '#946200',
                      }}
                    />
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>

        <Divider />

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
            px: 2,
            py: 1.8,
            bgcolor: '#FFFBFD',
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
            }}
          >
            Package Total
          </Typography>

          <Typography
            sx={{
              fontSize: 19,
              fontWeight: 800,
              color: '#A63D70',
            }}
          >
            ₹{formatPrice(selectedThemePackage?.packagePrice || 0)}
          </Typography>
        </Box>
      </Box>
    );
  };

  const renderCustomEventReview = () => {
    const serviceLabels: Record<string, string> = {
      'party-host': 'Party Host / Games Host',
      'tattoo-artist': 'Tattoo Artist',
      dj: 'DJ',
      'mehendi-artist': 'Mehendi Artist',
      magician: 'Magician',
      mascot: 'Mascot',
      'balloon-decoration': 'Balloon Decoration',
      'theme-character': 'Theme Characters',
    };

    const getServiceRequirement = (
      service: RequestedQuotationService,
    ) => {
      switch (service.serviceType) {
        case 'tattoo-artist':
        case 'mehendi-artist':
          return `Expected Crowd Count: ${service.crowdCount ?? 1}`;

        case 'dj':
          return `Number of Speakers: ${service.speakerCount ?? 1}`;

        default:
          return `Quantity: ${service.quantity ?? 1}`;
      }
    };

    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Alert severity="info">
          Please review your event information before saving. You can go back
          to make changes if anything is incorrect.
        </Alert>

        {/* EVENT INFORMATION */}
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
            occasionOptions.find(
              (item) => item.value === formData.occasion,
            )?.label || formData.occasion,
          )}

          {renderReviewRow(
            'Person / Event Name',
            formData.birthdayPersonName,
          )}

          {formData.occasion === 'birthday' &&
            renderReviewRow('Age', formData.age)}

          {renderReviewRow('Event Date', formData.eventDate)}

          {renderReviewRow(
            'Event Time',
            formatDisplayTime(formData.eventTime),
          )}

          {renderReviewRow('Venue Address', formData.venueAddress)}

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

        {/* SERVICES REQUESTED FOR QUOTATION */}
        <Box
          sx={{
            p: 2,
            border: '1px solid #E8C5D8',
            borderRadius: 2.5,
            bgcolor: '#FFFBFD',
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
              fontSize: 17,
              mb: 0.5,
            }}
          >
            Services Requested for Quotation
          </Typography>

          <Typography
            sx={{
              fontSize: 13,
              color: 'text.secondary',
              mb: 2,
            }}
          >
            Review the additional services you have requested for your event.
          </Typography>

          {requestedServices.length > 0 ? (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {requestedServices.map((service) => (
                <Box
                  key={service.serviceType}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    bgcolor: '#FFFFFF',
                    border: '1px solid #F1DCE8',
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      color: '#542044',
                      fontSize: 14,
                    }}
                  >
                    {serviceLabels[service.serviceType] ||
                      service.serviceType}
                  </Typography>

                  <Typography
                    sx={{
                      fontSize: 13,
                      color: '#7B2D62',
                      mt: 0.5,
                    }}
                  >
                    {getServiceRequirement(service)}
                  </Typography>

                  {service.notes && (
                    <Typography
                      sx={{
                        fontSize: 13,
                        color: 'text.secondary',
                        mt: 0.5,
                      }}
                    >
                      Notes: {service.notes}
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          ) : (
            <Typography
              sx={{
                fontSize: 13,
                color: 'text.secondary',
              }}
            >
              No additional services selected.
            </Typography>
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
            Add or Change Services
          </Button>
        </Box>

        {/* SELECTED THEME IMAGE */}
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

            <Typography
              sx={{
                mt: 0.75,
                fontSize: 13,
                color: 'text.secondary',
              }}
            >
              {selectedThemePhoto.title}
            </Typography>
          </Box>
        )}

        {/* INSPIRATION IMAGES */}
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
          Your event and requested services will be saved as a draft. You can
          publish it later when you are ready to request a quotation.
        </Alert>
      </Box>
    );
  };

  const renderPackageReview = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
      <Alert severity="info">
        Review your selected package and event details before proceeding
        to payment.
      </Alert>

      {selectedThemePackage && (
        <Card
          variant="outlined"
          sx={{
            borderRadius: 2.5,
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
                height: 170,
                objectFit: 'cover',
              }}
            />
          )}

          <CardContent>
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: 18,
                color: '#542044',
              }}
            >
              {selectedThemePackage.title}
            </Typography>

            {selectedThemePackage.description && (
              <Typography
                sx={{
                  fontSize: 13,
                  color: 'text.secondary',
                  mt: 0.75,
                }}
              >
                {selectedThemePackage.description}
              </Typography>
            )}

            <Typography
              sx={{
                fontSize: 13,
                color: 'text.secondary',
                mt: 1,
              }}
            >
              {selectedThemePackage.category} · {selectedThemePackage.occasion}
            </Typography>
          </CardContent>
        </Card>
      )}

      {renderPackageItems()}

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
          Event Details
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

        {renderReviewRow('Event Time', formatDisplayTime(formData.eventTime))}

        {renderReviewRow('Venue Address', formData.venueAddress)}

        {renderReviewRow('Theme', formData.theme)}

        {renderReviewRow(
          'Additional Requirements',
          formData.additionalRequirements,
        )}
      </Box>

      <Box
        sx={{
          p: 2,
          borderRadius: 2.5,
          bgcolor: '#FFF4F8',
          border: '1px solid #E8C5D8',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 2,
          }}
        >
          <Typography
            sx={{
              fontWeight: 800,
              color: '#542044',
            }}
          >
            Amount to Pay
          </Typography>

          <Typography
            sx={{
              fontSize: 22,
              fontWeight: 800,
              color: '#A63D70',
            }}
          >
            ₹{formatPrice(selectedThemePackage?.packagePrice || 0)}
          </Typography>
        </Box>

        <Typography
          sx={{
            fontSize: 12,
            color: 'text.secondary',
            mt: 0.75,
          }}
        >
          This is the saved total price of your customised package.
        </Typography>
      </Box>

      {pendingBookingId && (
        <Alert severity="warning">
          Your booking has already been created. Continuing will retry
          payment for the existing booking.
        </Alert>
      )}

      <Alert severity="success">
        No quotation request is needed for this ready-made package.
        Your booking will be confirmed after successful payment.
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
            gridTemplateColumns: '1fr',
            gap: 3,
            width: '100%',
          }}
        >
          {events.map((event) => {
            const pendingBooking = getPendingBooking(event._id);
            const isPaymentPending = Boolean(pendingBooking);

            const confirmedBooking = customerBookings.find(
              (booking) =>
                getBookingEventId(booking) === event._id &&
                booking.status === 'confirmed',
            );

            const customization = confirmedBooking
              ? bookingCustomizations[confirmedBooking._id]
              : undefined;

            const isDraftExpired =
              event.status === 'draft' &&
              event.eventDate !== undefined &&
              new Date(event.eventDate).setHours(23, 59, 59, 999) <
              new Date().getTime();

            return (
              <Card
                key={event._id}
                sx={{
                  width: '100%',
                  borderRadius: 3,
                  border: '1px solid #F1DCE8',
                  boxShadow: '0 4px 18px rgba(84,32,68,0.06)',
                  overflow: 'hidden',
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                  {/* THREE-COLUMN EVENT LAYOUT */}
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: {
                        xs: 'minmax(0, 1fr)',
                        md: 'minmax(300px, 1.1fr) minmax(240px, 1fr) minmax(260px, 1.25fr)',
                      },
                      gap: { xs: 2.5, md: 3 },
                      alignItems: 'start',
                    }}
                  >
                    {/* COLUMN 1: EXPANDABLE EVENT IMAGE */}
                    {/* COLUMN 1: EXPANDABLE EVENT IMAGE */}
                    <Box sx={{ minWidth: 0 }}>
                      {event.themeImageUrl || event.inspirationImages?.[0]?.mediaUrl ? (
                        <Box
                          onClick={() =>
                            setPreviewImage(
                              event.themeImageUrl || event.inspirationImages![0].mediaUrl,
                            )
                          }
                          sx={{
                            position: 'relative',
                            width: '100%',
                            height: { xs: 240, sm: 280, md: 320, lg: 350 },
                            borderRadius: 2,
                            overflow: 'hidden',
                            cursor: 'pointer',
                            bgcolor: '#F8EDF3',
                            '&:hover img': {
                              transform: 'scale(1.05)',
                            },
                            '&:hover .event-expand-icon': {
                              opacity: 1,
                            },
                          }}
                        >
                          <Box
                            component="img"
                            src={
                              event.themeImageUrl || event.inspirationImages![0].mediaUrl
                            }
                            alt={event.theme || 'Event image'}
                            sx={{
                              width: '100%',
                              height: '100%',
                              objectFit: 'cover',
                              display: 'block',
                              transition: 'transform 0.25s ease',
                            }}
                          />

                          <IconButton
                            className="event-expand-icon"
                            aria-label="Expand event image"
                            onClick={(clickEvent) => {
                              clickEvent.stopPropagation();
                              setPreviewImage(
                                event.themeImageUrl || event.inspirationImages![0].mediaUrl,
                              );
                            }}
                            sx={{
                              position: 'absolute',
                              right: 10,
                              bottom: 10,
                              bgcolor: 'rgba(0,0,0,0.65)',
                              color: '#fff',
                              opacity: { xs: 1, sm: 0 },
                              transition: 'opacity 0.2s ease',
                              '&:hover': {
                                bgcolor: 'rgba(0,0,0,0.85)',
                              },
                            }}
                          >
                            <OpenInFullIcon fontSize="small" />
                          </IconButton>
                        </Box>
                      ) : (
                        <Box
                          sx={{
                            width: '100%',
                            height: { xs: 240, sm: 280, md: 320, lg: 350 },
                            borderRadius: 2,
                            bgcolor: '#F8EDF3',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            color: '#A63D70',
                          }}
                        >
                          <Typography sx={{ fontWeight: 600 }}>
                            No event image
                          </Typography>
                        </Box>
                      )}
                    </Box>

                    {/* COLUMN 2: EVENT DETAILS */}
                    <Box sx={{ minWidth: 0 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 1,
                          mb: 1.5,
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: 19,
                            fontWeight: 750,
                            color: '#542044',
                            overflowWrap: 'anywhere',
                          }}
                        ><strong>Name:</strong>{' '}
                          {event.birthdayPersonName || 'My Event'}
                        </Typography>

                        <Chip
                          size="small"
                          label={
                            isPaymentPending
                              ? 'Payment Pending'
                              : isDraftExpired
                                ? 'Closed'
                                : event.status === 'confirmed'
                                  ? 'Booking confirmed'
                                  : event.visibility === 'public' && event.status === 'planning'
                                    ? 'Awaiting quotation'
                                    : event.status
                          }
                          color="default"
                          sx={{
                            textTransform: 'none',
                            fontWeight: 700,
                            bgcolor: isPaymentPending
                              ? '#FFF3D6'
                              : isDraftExpired
                                ? '#EEEEF0'
                                : event.status === 'confirmed'
                                  ? '#E5F5E9'
                                  : event.visibility === 'public' && event.status === 'planning'
                                    ? '#F3E5F5'
                                    : event.status === 'draft'
                                      ? '#EEEEF0'
                                      : '#FFF0F5',

                            color: isPaymentPending
                              ? '#946200'
                              : isDraftExpired
                                ? '#55545A'
                                : event.status === 'confirmed'
                                  ? '#247A3D'
                                  : event.visibility === 'public' && event.status === 'planning'
                                    ? '#7B2D62'
                                    : event.status === 'draft'
                                      ? '#55545A'
                                      : '#A63D70',
                          }}
                        />
                      </Box>

                      <Typography sx={{ fontSize: 14, mb: 1 }}>
                        <strong>Event:</strong>{' '}
                        {event.occasion
                          ? event.occasion
                            .replaceAll('-', ' ')
                            .replace(/\b\w/g, (char) => char.toUpperCase())
                          : 'Not specified'}
                      </Typography>

                      <Typography sx={{ fontSize: 14, mb: 1 }}>
                        <strong>Date:</strong>{' '}
                        {event.eventDate
                          ? new Date(event.eventDate).toLocaleDateString()
                          : 'Not selected'}
                      </Typography>

                      <Typography sx={{ fontSize: 14, mb: 1 }}>
                        <strong>Time:</strong> {event.eventTime || 'Not selected'}
                      </Typography>

                      <Typography
                        sx={{
                          fontSize: 14,
                          mb: 1,
                          overflowWrap: 'anywhere',
                        }}
                      >
                        <strong>Address:</strong>{' '}
                        {event.venueAddress || 'Not selected'}
                      </Typography>

                      {event.status === 'confirmed' && (
                        <Alert
                          severity="success"
                          sx={{
                            mb: 2,
                            alignItems: 'flex-start',
                            '& .MuiAlert-message': {
                              whiteSpace: 'normal',
                              lineHeight: 1.6,
                            },
                          }}
                        >
                          Team details will be updated shortly for your event so that
                          you can contact them directly regarding your events.
                        </Alert>
                      )}
                    </Box>

                    {/* COLUMN 3: BOOKED SERVICES */}
                    <Box
                      sx={{
                        minWidth: 0,
                        p: 2,
                        borderRadius: 2,
                        bgcolor: '#FFFBFD',
                        border: '1px solid #F1DCE8',
                      }}
                    >
                      <Typography
                        sx={{
                          fontSize: 16,
                          fontWeight: 800,
                          color: '#7B2D62',
                          mb: 1.5,
                        }}
                      >
                        Services booked
                      </Typography>

                      {confirmedBooking ? (
                        customization ? (
                          <>
                            <Typography
                              sx={{
                                fontWeight: 750,
                                color: '#542044',
                                mb: 1.5,
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {customization.title}
                            </Typography>

                            {customization.packageItems
                              .filter((item) => item.isIncluded)
                              .map((item, index) => (
                                <Box
                                  key={
                                    item._id ||
                                    item.sourceItemId ||
                                    item.serviceId ||
                                    `${confirmedBooking._id}-${index}`
                                  }
                                  sx={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'flex-start',
                                    gap: 2,
                                    py: 1,
                                    borderBottom: '1px solid #F1DCE8',
                                  }}
                                >
                                  <Box sx={{ flex: 1, minWidth: 0 }}>
                                    <Typography
                                      sx={{
                                        fontSize: 14,
                                        fontWeight: 650,
                                        overflowWrap: 'anywhere',
                                      }}
                                    >
                                      {item.itemName}
                                    </Typography>

                                    <Typography variant="body2" color="text.secondary">
                                      {item.quantity} {item.unit} × ₹
                                      {item.unitPrice.toLocaleString('en-IN')}
                                    </Typography>
                                  </Box>

                                  <Typography
                                    sx={{
                                      fontSize: 14,
                                      fontWeight: 700,
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    ₹
                                    {(item.quantity * item.unitPrice).toLocaleString('en-IN')}
                                  </Typography>
                                </Box>
                              ))}

                            <Box
                              sx={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                gap: 1,
                                mt: 2,
                              }}
                            >
                              <Typography sx={{ fontWeight: 800 }}>
                                Package total
                              </Typography>

                              <Typography
                                sx={{
                                  fontWeight: 800,
                                  color: '#A52B70',
                                  fontSize: 16,
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                ₹{customization.packagePrice.toLocaleString('en-IN')}
                              </Typography>
                            </Box>
                          </>
                        ) : (
                          <Typography variant="body2" color="text.secondary">
                            Loading booked service details...
                          </Typography>
                        )
                      ) : (
                        <Typography variant="body2" color="text.secondary">
                          No confirmed booking yet.
                        </Typography>
                      )}

                      {!isPaymentPending && (
                        <Divider sx={{ my: 2 }} />
                      )}

                      {!isPaymentPending && !confirmedBooking && (
                        event.visibility === 'public' ? (
                          <Typography
                            variant="body2"
                            sx={{
                              color: '#7B2D62',
                              lineHeight: 1.6,
                            }}
                          >
                            <Alert
                              severity="success"
                              sx={{
                                borderRadius: 1,
                                backgroundColor: '#E8F5E9',
                                color: '#256B35',
                                border: '1px solid #A5D6A7',
                                alignItems: 'flex-start',
                                '& .MuiAlert-icon': {
                                  color: '#2E7D32',
                                },
                                '& .MuiAlert-message': {
                                  lineHeight: 1.6,
                                },
                              }}>
                              Your event details are saved and published. Our team will shortly send you a quotation for your requested decoration.
                            </Alert>
                          </Typography>
                        ) : (
                          <Alert
                            severity="warning"
                            sx={{
                              borderRadius: 1,
                              backgroundColor: '#FFF4CC',
                              color: '#805600',
                              border: '1px solid #F2D27A',
                              alignItems: 'flex-start',
                              '& .MuiAlert-icon': { color: '#D99A00' },
                              '& .MuiAlert-message': { lineHeight: 1.6 },
                            }}
                          >
                            Your event details have been saved successfully. Please publish your event to make it available for further processing.
                          </Alert>
                        )
                      )}

                      {!confirmedBooking && (
                        <Divider sx={{ my: 2 }} />
                      )}

                      {/* PAYMENT ACTIONS OR EVENT ACTIONS */}
                      {isPaymentPending && pendingBooking ? (
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 1.5,
                          }}
                        >
                          <Alert
                            severity="warning"
                            sx={{
                              borderRadius: 1,
                              backgroundColor: '#FFF4CC',
                              color: '#805600',
                              border: '1px solid #F2D27A',
                              alignItems: 'flex-start',
                              '& .MuiAlert-icon': {
                                color: '#D99A00',
                              },
                              '& .MuiAlert-message': {
                                lineHeight: 1.6,
                              },
                            }}>
                            Your event details are saved, but payment has not been
                            completed. Your booking is not confirmed yet.
                          </Alert>
                          <Divider sx={{ my: 2 }} />
                          <Typography sx={{ fontSize: 14 }}>
                            <strong>Amount due:</strong>{' '}
                            {pendingBooking.currency || 'INR'}{' '}
                            {Number(pendingBooking.amount).toLocaleString('en-IN')}
                          </Typography>
                          <Divider sx={{ my: 2 }} />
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
                            {paymentInProgress ? (
                              <CircularProgress size={20} color="inherit" />
                            ) : (
                              'Pay Now'
                            )}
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
                            flexDirection: 'column',
                            gap: 1.5,
                          }}
                        >
                          {(event.status === 'draft' ||
                            event.status === 'planning' ||
                            event.visibility === 'public') && (
                              <>
                                <Button
                                  fullWidth
                                  variant="contained"
                                  onClick={() => handleOpenEdit(event)}
                                  sx={{
                                    bgcolor: '#A63D70',
                                    fontWeight: 700,
                                    '&:hover': {
                                      bgcolor: '#7B2D62',
                                    },
                                  }}
                                >
                                  Edit
                                </Button>

                                {event.status === 'draft' && (
                                  <Button
                                    fullWidth
                                    variant="outlined"
                                    disabled={publishingEventId === event._id}
                                    onClick={() => void handlePublishEvent(event._id)}
                                    sx={{
                                      borderColor: '#A63D70',
                                      color: '#A63D70',
                                      fontWeight: 700,
                                    }}
                                  >
                                    {publishingEventId === event._id
                                      ? 'Publishing...'
                                      : 'Publish'}
                                  </Button>
                                )}

                                <Button
                                  fullWidth
                                  variant="outlined"
                                  color="error"
                                  disabled={deletingEventId === event._id}
                                  onClick={() => void handleDeleteEvent(event._id)}
                                >
                                  {deletingEventId === event._id
                                    ? 'Deleting...'
                                    : 'Delete'}
                                </Button>
                              </>
                            )}
                        </Box>
                      )}
                    </Box>
                  </Box>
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
              disabled={
                saving ||
                (customEventStep === 'details' &&
                  !editingEventId &&
                  inspirationFiles.length === 0)
              }
              sx={{
                bgcolor: '#A63D70',
                px: 3,
                fontWeight: 700,
                '&:hover': {
                  bgcolor: '#7B2D62',
                },
                '&:disabled': {
                  bgcolor: '#D8B8C9',
                  color: '#FFFFFF',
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
              maxHeight: '82vh',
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
            {packageBookingStep === 'review'
              ? 'Review Your Package Booking'
              : 'Complete Your Package Booking'}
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

            {packageBookingStep === 'details' ? (
              <>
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
                      <Typography
                        sx={{
                          fontWeight: 750,
                          color: '#542044',
                        }}
                      >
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
                        {formatPrice(selectedThemePackage.packagePrice)}
                      </Typography>
                    </CardContent>
                  </Card>
                )}

                {renderPackageItems()}

                <Typography
                  sx={{
                    fontWeight: 800,
                    color: '#542044',
                    mt: 2.5,
                    mb: 1.5,
                  }}
                >
                  Your Event Details
                </Typography>

                {renderEventFields(true)}

                <Alert severity="info" sx={{ mt: 2 }}>
                  This is a ready-made package booking. No inspiration images
                  or quotation request are required. Review your package and
                  event information before proceeding to payment.
                </Alert>
              </>
            ) : (
              renderPackageReview()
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
                packageBookingStep === 'review'
                  ? () => {
                    setPackageBookingStep('details');
                    setFormError('');
                  }
                  : handleClosePackageDialog
              }
              disabled={saving || paymentInProgress}
              sx={{ color: '#7B2D62' }}
            >
              {packageBookingStep === 'review' ? 'Back to Edit' : 'Cancel'}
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
              ) : packageBookingStep === 'review' ? (
                pendingBookingId ? 'Retry Payment' : 'Pay Now'
              ) : (
                'Continue to Review'
              )}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* DUPLICATE EVENT CONFIRMATION MODAL */}
      <Dialog
        open={Boolean(duplicatePublishEventId && duplicateEvent)}
        onClose={handleCancelDuplicatePublish}
        fullWidth
        maxWidth="sm"
        slotProps={{
          paper: {
            sx: {
              borderRadius: 3,
              p: 1,
            },
          },
        }}
      >
        <DialogTitle sx={{ color: '#542044', fontWeight: 800 }}>
          Matching Event Already Exists
        </DialogTitle>

        <DialogContent>
          <Alert severity="warning" sx={{ mb: 2 }}>
            {duplicatePublishMessage}
          </Alert>

          {duplicateEvent && (
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                bgcolor: '#FFFBFD',
                border: '1px solid #F1DCE8',
              }}
            >
              {renderReviewRow(
                'Person / Event Name',
                duplicateEvent.birthdayPersonName || 'Not available',
              )}

              {renderReviewRow(
                'Event Date',
                duplicateEvent.eventDate
                  ? new Date(duplicateEvent.eventDate).toLocaleDateString()
                  : 'Not available',
              )}

              {renderReviewRow(
                'Venue',
                duplicateEvent.venueAddress || 'Not available',
              )}

              {renderReviewRow(
                'Payment Status',
                duplicateEvent.paymentCompleted
                  ? 'Payment completed'
                  : 'Payment not completed',
              )}
            </Box>
          )}

          <Typography
            sx={{
              mt: 2,
              fontSize: 14,
              color: 'text.secondary',
            }}
          >
            Do you still want to publish this event? Selecting No will leave
            your current event as a draft.
          </Typography>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, gap: 1 }}>
          <Button
            onClick={handleCancelDuplicatePublish}
            sx={{ color: '#7B2D62' }}
          >
            No, Keep as Draft
          </Button>

          <Button
            variant="contained"
            disabled={Boolean(publishingEventId)}
            onClick={() => void handleConfirmDuplicatePublish()}
            sx={{
              bgcolor: '#A63D70',
              '&:hover': { bgcolor: '#7B2D62' },
            }}
          >
            {publishingEventId ? (
              <CircularProgress size={20} color="inherit" />
            ) : (
              'Yes, Publish Anyway'
            )}
          </Button>
        </DialogActions>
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

      {/* EVENT ALREADY EXISTS ERROR DIALOG */}
      <Dialog
        open={Boolean(publishErrorDialog)}
        onClose={() => setPublishErrorDialog('')}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle sx={{ color: '#542044', fontWeight: 800 }}>
          Event Already Exists
        </DialogTitle>

        <DialogContent>
          <Alert severity="warning">
            {publishErrorDialog}
          </Alert>
        </DialogContent>

        <DialogActions>
          <Button
            onClick={() => setPublishErrorDialog('')}
            variant="contained"
            sx={{
              bgcolor: '#A63D70',
              '&:hover': { bgcolor: '#7B2D62' },
            }}
          >
            OK
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CustomerEventsPage;