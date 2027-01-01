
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

  budget?: number;

  venueType: 'indoor' | 'outdoor' | 'not-decided';
  additionalRequirements?: string;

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
  status?: 'draft' | 'planning';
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

export const getMyEvents = async (): Promise<BirthdayEvent[]> => {
  const response = await api.get<EventsResponse>('/events');
  return response.data.data;
};

export const createEvent = async (
  payload: CreateEventPayload
): Promise<EventResponse> => {
  const response = await api.post<EventResponse>('/events', payload);
  return response.data;
};

export const updateEvent = async (
  eventId: string,
  payload: Partial<CreateEventPayload>
): Promise<EventResponse> => {
  const response = await api.patch<EventResponse>(
    `/events/${eventId}`,
    payload
  );

  return response.data;
};

export const deleteEvent = async (eventId: string): Promise<void> => {
  await api.delete(`/events/${eventId}`);
};

export const publishEvent = async (
  eventId: string
): Promise<EventResponse> => {
  const response = await api.patch<EventResponse>(
    `/events/${eventId}/publish`
  );

  return response.data;
};
