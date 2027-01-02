
import api from './api';

export type EventOccasion =
  | 'birthday'
  | 'wedding'
  | 'engagement'
  | 'anniversary'
  | 'baby-shower'
  | 'graduation'
  | 'corporate-event'
  | 'other';

export type EventServiceCategory =
  | 'decoration'
  | 'catering'
  | 'photography'
  | 'entertainment'
  | 'complete-planning';

export type EventServicePricingType = 'fixed' | 'starting-from';

export interface SelectedEventService {
  serviceId: string;
  serviceName: string;
  category: EventServiceCategory;
  pricingType: EventServicePricingType;
  unitPrice: number;
  totalPrice: number;
}

export interface InspirationImage {
  mediaUrl: string;
  publicId: string;
}

export interface BirthdayEvent {
  _id: string;
  customerId: string;
  occasion: EventOccasion;
  birthdayPersonName?: string;
  age?: number;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  guestCount?: number;
  theme?: string;
  themeImageId?: string | null;
  themeImageUrl?: string | null;
  inspirationImages?: InspirationImage[];
  budget?: number;
  venueType: 'indoor' | 'outdoor' | 'not-decided';
  additionalRequirements?: string;
  selectedServices: SelectedEventService[];
  selectedServicesTotal: number;
  status: 'draft' | 'planning' | 'confirmed' | 'completed' | 'cancelled';
  visibility: 'private' | 'public';
  quotationDeadline?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEventPayload {
  occasion: EventOccasion;
  birthdayPersonName?: string;
  age?: number;
  eventDate?: string;
  eventTime?: string;
  venueAddress?: string;
  guestCount?: number;
  theme?: string;
  themeImageId?: string;
  budget?: number;
  venueType?: 'indoor' | 'outdoor' | 'not-decided';
  additionalRequirements?: string;
  selectedServiceIds?: string[];
  status?: 'draft' | 'planning';
  requestedServices?: RequestedQuotationService[];
}

export interface DuplicateEventInfo {
  eventId: string;
  birthdayPersonName?: string;
  eventDate?: string;
  venueAddress?: string;
  status: BirthdayEvent['status'];
  visibility: BirthdayEvent['visibility'];
  paymentCompleted: boolean;
}

interface EventsResponse {
  success: boolean;
  data: BirthdayEvent[];
}

interface EventResponse {
  success: boolean;
  message: string;
  data: BirthdayEvent;
}

export interface PublishEventResponse {
  success: boolean;
  requiresConfirmation: boolean;
  message: string;
  data: {
    duplicate?: DuplicateEventInfo | null;
    event?: BirthdayEvent;
  };
}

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

const createEventFormData = (
  payload: Partial<CreateEventPayload>,
  images: File[],
): FormData => {
  const formData = new FormData();

  Object.entries(payload).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (key === 'requestedServices') {
      formData.append(key, JSON.stringify(value));
      return;
    }

    if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
      return;
    }

    formData.append(key, String(value));
  });

  images.forEach((image) => {
    formData.append('inspirationImages', image);
  });

  return formData;
};

const multipartConfig = {
  headers: {
    'Content-Type': undefined,
  },
};

export const getMyEvents = async (): Promise<BirthdayEvent[]> => {
  const response = await api.get<EventsResponse>('/events');
  return response.data.data;
};

export const createEvent = async (
  payload: CreateEventPayload,
  inspirationImages: File[] = [],
): Promise<EventResponse> => {
  if (inspirationImages.length > 0) {
    const formData = createEventFormData(payload, inspirationImages);

    const response = await api.post<EventResponse>(
      '/events',
      formData,
      multipartConfig,
    );

    return response.data;
  }

  const response = await api.post<EventResponse>('/events', payload);
  return response.data;
};

export const updateEvent = async (
  eventId: string,
  payload: Partial<CreateEventPayload>,
  inspirationImages: File[] = [],
): Promise<EventResponse> => {
  if (inspirationImages.length > 0) {
    const formData = createEventFormData(payload, inspirationImages);

    const response = await api.patch<EventResponse>(
      `/events/${eventId}`,
      formData,
      multipartConfig,
    );

    return response.data;
  }

  const response = await api.patch<EventResponse>(
    `/events/${eventId}`,
    payload,
  );

  return response.data;
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  await api.delete(`/events/${eventId}`);
};

// First call checks for duplicates.
// Pass true only after the customer confirms publishing anyway.
export const publishEvent = async (
  eventId: string,
  confirmDuplicate = false,
): Promise<PublishEventResponse> => {
  const response = await api.patch<PublishEventResponse>(
    `/events/${eventId}/publish`,
    { confirmDuplicate },
  );

  return response.data;
};
