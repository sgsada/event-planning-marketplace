import { useCallback, useEffect, useState, type FormEvent } from 'react';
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
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import RefreshIcon from '@mui/icons-material/Refresh';
import EventIcon from '@mui/icons-material/Event';
import PeopleIcon from '@mui/icons-material/People';
import LocationOnIcon from '@mui/icons-material/LocationOn';

import api from '../../services/api';

import {
    createEventQuotation,
    getMyOrganizerQuotations,
    type CreateEventQuotationPayload,
    type CustomerQuotation,
} from '../../services/quotation.service';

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

interface InspirationImage {
    _id?: string;
    mediaUrl: string;
}

interface AvailableEvent {
    _id: string;
    occasion?: string;
    birthdayPersonName?: string;
    age?: number;
    eventDate?: string;
    eventTime?: string;
    venueAddress?: string;
    guestCount?: number;
    theme?: string;
    themeImageUrl?: string;
    budget?: number;
    venueType?: 'indoor' | 'outdoor' | 'not-decided';
    additionalRequirements?: string;
    requestedServices?: RequestedQuotationService[];
    inspirationImages?: InspirationImage[];
    quotationDeadline?: string;
    status: 'draft' | 'planning' | 'confirmed' | 'completed' | 'cancelled';
    visibility: 'private' | 'public';
    createdAt: string;
    updatedAt: string;
}

interface AvailableEventsResponse {
    success: boolean;
    data: AvailableEvent[];
}

interface QuotationFormItem {
    name: string;
    description: string;
    quantity: number;
    unitPrice: number | '';
    requestedServiceType?: RequestedQuotationService['serviceType'];
}

interface OrganizerQuotation extends Omit<CustomerQuotation, 'eventId'> {
    eventId?: string | { _id: string };
}

const getTodayDate = (): string => {
    const date = new Date();

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
};

const getDefaultValidityDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() + 7);

    return [
        date.getFullYear(),
        String(date.getMonth() + 1).padStart(2, '0'),
        String(date.getDate()).padStart(2, '0'),
    ].join('-');
};

const getQuotationEventId = (quotation: OrganizerQuotation): string => {
    if (!quotation.eventId) return '';

    return typeof quotation.eventId === 'string'
        ? quotation.eventId
        : quotation.eventId._id;
};

const getQuotationStatusLabel = (
    status: CustomerQuotation['status'],
): string => {
    const labels: Record<CustomerQuotation['status'], string> = {
        pending: 'Quotation Submitted',
        accepted: 'Accepted',
        rejected: 'Rejected',
        expired: 'Expired',
        cancelled: 'Cancelled',
    };

    return labels[status] ?? status;
};

const getQuotationStatusColor = (
    status: CustomerQuotation['status'],
): 'success' | 'warning' | 'error' | 'default' => {
    switch (status) {
        case 'accepted':
            return 'success';
        case 'pending':
            return 'warning';
        case 'rejected':
        case 'expired':
        case 'cancelled':
            return 'error';
        default:
            return 'default';
    }
};

function OrganizerAvailableEventsPage() {
    const [events, setEvents] = useState<AvailableEvent[]>([]);
    const [quotations, setQuotations] = useState<OrganizerQuotation[]>([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedEvent, setSelectedEvent] =
        useState<AvailableEvent | null>(null);

    const [existingQuotation, setExistingQuotation] =
        useState<OrganizerQuotation | null>(null);

    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const [items, setItems] = useState<QuotationFormItem[]>([
        {
            name: '',
            description: '',
            quantity: 1,
            unitPrice: '',
        },
    ]);

    const [requestedServicePrices, setRequestedServicePrices] = useState<
        Record<string, string>
    >({});

    const [discount, setDiscount] = useState(0);
    const [termsAndConditions, setTermsAndConditions] = useState('');
    const [validUntil, setValidUntil] = useState(getDefaultValidityDate());

    const [submitting, setSubmitting] = useState(false);
    const [quotationError, setQuotationError] = useState('');

    const fetchAvailableEvents = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const [eventsResponse, organizerQuotations] = await Promise.all([
                api.get<AvailableEventsResponse>('/events/available'),
                getMyOrganizerQuotations(),
            ]);

            setEvents(eventsResponse.data.data ?? []);

            setQuotations(
                organizerQuotations.filter(
                    (quotation) => quotation.quotationType === 'event',
                ) as OrganizerQuotation[],
            );
        } catch (err: unknown) {
            const requestError = err as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setError(
                requestError.response?.data?.message ||
                    'Unable to load available events and quotations. Please try again.',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAvailableEvents();
    }, [fetchAvailableEvents]);

    const formatDate = (date?: string): string => {
        if (!date) return 'Not specified';

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return 'Not specified';
        }

        return parsedDate.toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    const formatBudget = (budget?: number): string => {
        if (budget === undefined || budget === null) {
            return 'Not specified';
        }

        return `₹${budget.toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const getEventQuotation = (
        eventId: string,
    ): OrganizerQuotation | undefined => {
        return quotations.find(
            (quotation) => getQuotationEventId(quotation) === eventId,
        );
    };

    const getRequestedServiceLabel = (
        serviceType: RequestedQuotationService['serviceType'],
    ): string => {
        const labels: Record<
            RequestedQuotationService['serviceType'],
            string
        > = {
            'party-host': 'Party Host / Games Host',
            'tattoo-artist': 'Tattoo Artist',
            dj: 'DJ',
            'mehendi-artist': 'Mehendi Artist',
            magician: 'Magician',
            mascot: 'Mascot',
            'balloon-decoration': 'Balloon Decoration',
            'theme-character': 'Theme Character',
        };

        return labels[serviceType];
    };

    const getRequestedServiceRequirement = (
        service: RequestedQuotationService,
    ): string => {
        switch (service.serviceType) {
            case 'tattoo-artist':
            case 'mehendi-artist':
                return `Expected crowd: ${service.crowdCount ?? 'Not specified'}`;

            case 'dj':
                return `Number of speakers: ${service.speakerCount ?? 'Not specified'}`;

            case 'balloon-decoration':
                return `Number of balloons: ${service.quantity ?? 'Not specified'}`;

            default:
                return `Quantity: ${service.quantity ?? 'Not specified'}`;
        }
    };

    const getRequestedServiceQuantity = (
        service: RequestedQuotationService,
    ): number => {
        if (
            service.serviceType === 'tattoo-artist' ||
            service.serviceType === 'mehendi-artist'
        ) {
            return Math.max(1, service.crowdCount ?? 1);
        }

        if (service.serviceType === 'dj') {
            return Math.max(1, service.speakerCount ?? 1);
        }

        return Math.max(1, service.quantity ?? 1);
    };

    const createRequestedServiceItem = (
        service: RequestedQuotationService,
    ): QuotationFormItem => ({
        name: getRequestedServiceLabel(service.serviceType),
        description: [
            getRequestedServiceRequirement(service),
            service.notes ? `Notes: ${service.notes}` : '',
        ]
            .filter(Boolean)
            .join('. '),
        quantity: getRequestedServiceQuantity(service),
        unitPrice: 0,
        requestedServiceType: service.serviceType,
    });

    const requestedServiceItems = items.filter(
        (item) => Boolean(item.requestedServiceType),
    );

    const additionalQuotationItems = items
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !item.requestedServiceType);

    const subtotal = items.reduce(
        (total, item) =>
            total +
            item.quantity * (item.unitPrice === '' ? 0 : item.unitPrice),
        0,
    );

    const totalAmount = Math.max(0, subtotal - discount);

    const resetQuotationForm = () => {
        setItems([
            {
                name: '',
                description: '',
                quantity: 1,
                unitPrice: '',
            },
        ]);

        setRequestedServicePrices({});
        setDiscount(0);
        setTermsAndConditions('');
        setValidUntil(getDefaultValidityDate());
        setQuotationError('');
    };

    const handleOpenEvent = (event: AvailableEvent) => {
        resetQuotationForm();

        const quotation = getEventQuotation(event._id);

        setExistingQuotation(quotation ?? null);

        if (!quotation) {
            const requestedItems = (event.requestedServices ?? []).map(
                createRequestedServiceItem,
            );

            setItems(
                requestedItems.length > 0
                    ? requestedItems
                    : [
                          {
                              name: '',
                              description: '',
                              quantity: 1,
                              unitPrice: '',
                          },
                      ],
            );

            setRequestedServicePrices(
                Object.fromEntries(
                    (event.requestedServices ?? []).map((service) => [
                        service.serviceType,
                        '',
                    ]),
                ),
            );
        }

        setSelectedEvent(event);
    };

    const handleCloseEvent = () => {
        if (submitting) return;

        setSelectedEvent(null);
        setPreviewImage(null);
        setExistingQuotation(null);
        resetQuotationForm();
    };

    const handleAddItem = () => {
        setItems((previousItems) => [
            ...previousItems,
            {
                name: '',
                description: '',
                quantity: 1,
                unitPrice: '',
            },
        ]);
    };

    const handleRemoveItem = (index: number) => {
        setItems((previousItems) =>
            previousItems.filter((_, itemIndex) => itemIndex !== index),
        );
    };

    const handleItemChange = (
        index: number,
        field: keyof QuotationFormItem,
        value: string | number,
    ) => {
        setItems((previousItems) =>
            previousItems.map((item, itemIndex) =>
                itemIndex === index
                    ? { ...item, [field]: value }
                    : item,
            ),
        );
    };

    const handleRequestedServicePriceChange = (
        serviceType: RequestedQuotationService['serviceType'],
        value: string,
    ) => {
        setRequestedServicePrices((previous) => ({
            ...previous,
            [serviceType]: value,
        }));

        setItems((previousItems) =>
            previousItems.map((item) =>
                item.requestedServiceType === serviceType
                    ? {
                          ...item,
                          unitPrice:
                              value.trim() === '' ? '' : Number(value),
                      }
                    : item,
            ),
        );
    };

    const handleSubmitQuotation = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (!selectedEvent) return;

        const alreadySubmitted = getEventQuotation(selectedEvent._id);

        if (alreadySubmitted || existingQuotation) {
            setQuotationError(
                'You have already submitted a quotation for this event.',
            );
            return;
        }

        setQuotationError('');

        const hasEmptyRequestedServicePrice = (
            selectedEvent.requestedServices ?? []
        ).some((service) => {
            const price = requestedServicePrices[service.serviceType];

            return (
                price === undefined ||
                price.trim() === '' ||
                !Number.isFinite(Number(price)) ||
                Number(price) < 0
            );
        });

        if (hasEmptyRequestedServicePrice) {
            setQuotationError(
                'Please enter a valid price for every requested service.',
            );
            return;
        }

        if (
            items.length === 0 ||
            items.some(
                (item) =>
                    !item.name.trim() ||
                    item.quantity < 1 ||
                    item.unitPrice === '' ||
                    !Number.isFinite(item.unitPrice) ||
                    item.unitPrice < 0,
            )
        ) {
            setQuotationError(
                'Please provide a valid name, quantity and price for every quotation item.',
            );
            return;
        }

        if (discount < 0 || discount > subtotal) {
            setQuotationError(
                'Discount cannot be greater than the quotation subtotal.',
            );
            return;
        }

        if (!validUntil || validUntil < getTodayDate()) {
            setQuotationError(
                'Please select a valid quotation expiry date.',
            );
            return;
        }

        try {
            setSubmitting(true);

            const payload: CreateEventQuotationPayload = {
                eventId: selectedEvent._id,
                items: items.map((item) => ({
                    name: item.name.trim(),
                    description: item.description.trim() || undefined,
                    quantity: item.quantity,
                    unitPrice: Number(item.unitPrice),
                })),
                discount,
                termsAndConditions:
                    termsAndConditions.trim() || undefined,
                validUntil: new Date(
                    `${validUntil}T23:59:59`,
                ).toISOString(),
            };

            const createdQuotation = await createEventQuotation(payload);

            const savedQuotation =
                createdQuotation as OrganizerQuotation;

            setQuotations((previous) => [
                savedQuotation,
                ...previous.filter(
                    (quotation) =>
                        quotation._id !== savedQuotation._id &&
                        getQuotationEventId(quotation) !== selectedEvent._id,
                ),
            ]);

            setExistingQuotation(savedQuotation);
        } catch (err: unknown) {
            const requestError = err as {
                response?: {
                    status?: number;
                    data?: {
                        message?: string;
                    };
                };
            };

            if (requestError.response?.status === 409) {
                setQuotationError(
                    'A quotation has already been submitted for this event. Refresh the page to view its latest status.',
                );

                try {
                    const latestQuotations =
                        await getMyOrganizerQuotations();

                    const eventQuotations = latestQuotations.filter(
                        (quotation) =>
                            quotation.quotationType === 'event',
                    ) as OrganizerQuotation[];

                    setQuotations(eventQuotations);

                    const latestQuotation = eventQuotations.find(
                        (quotation) =>
                            getQuotationEventId(quotation) ===
                            selectedEvent._id,
                    );

                    if (latestQuotation) {
                        setExistingQuotation(latestQuotation);
                        setQuotationError('');
                    }
                } catch {
                    // Preserve the duplicate-submission message.
                }
            } else {
                setQuotationError(
                    requestError.response?.data?.message ||
                        'Unable to submit your quotation. Please try again.',
                );
            }
        } finally {
            setSubmitting(false);
        }
    };

    const existingQuotationSubtotal =
        existingQuotation?.items.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0,
        ) ?? 0;

    const existingQuotationTotal =
        existingQuotation?.totalAmount ??
        Math.max(
            0,
            existingQuotationSubtotal -
                (existingQuotation?.discount ?? 0),
        );

    return (
        <Box sx={{ width: '100%' }}>
            {/* PAGE HEADER */}
            <Box
                sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: { xs: 'flex-start', sm: 'center' },
                    flexDirection: { xs: 'column', sm: 'row' },
                    gap: 2,
                    mb: 3,
                }}
            >
                <Box>
                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                        Available Events
                    </Typography>

                    <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                        Browse published customer events and find opportunities
                        to submit quotations.
                    </Typography>
                </Box>

                <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    onClick={() => void fetchAvailableEvents()}
                    disabled={loading}
                >
                    Refresh
                </Button>
            </Box>

            {error && (
                <Alert
                    severity="error"
                    sx={{ mb: 3 }}
                    action={
                        <Button
                            color="inherit"
                            size="small"
                            onClick={() => void fetchAvailableEvents()}
                        >
                            Retry
                        </Button>
                    }
                >
                    {error}
                </Alert>
            )}

            {/* LOADING */}
            {loading ? (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: 250,
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : events.length === 0 ? (
                <Card variant="outlined">
                    <CardContent sx={{ py: 6, textAlign: 'center' }}>
                        <EventIcon
                            sx={{
                                fontSize: 55,
                                color: 'text.secondary',
                                mb: 1,
                            }}
                        />

                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            No Available Events
                        </Typography>

                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            There are currently no published customer events
                            available for quotations.
                        </Typography>

                        <Button
                            variant="outlined"
                            sx={{ mt: 2 }}
                            onClick={() => void fetchAvailableEvents()}
                        >
                            Refresh Events
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <Box>
                    <Typography color="text.secondary" sx={{ mb: 2 }}>
                        {events.length} event{events.length !== 1 ? 's' : ''}{' '}
                        available
                    </Typography>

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
                        {events.map((event) => {
                            const quotation = getEventQuotation(event._id);

                            return (
                                <Card
                                    key={event._id}
                                    variant="outlined"
                                    sx={{
                                        height: '100%',
                                        display: 'flex',
                                        flexDirection: 'column',
                                        borderRadius: 3,
                                    }}
                                >
                                    <CardContent sx={{ flexGrow: 1 }}>
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                justifyContent:
                                                    'space-between',
                                                alignItems: 'flex-start',
                                                gap: 1,
                                            }}
                                        >
                                            <Typography
                                                variant="h6"
                                                sx={{ fontWeight: 700 }}
                                            >
                                                {event.birthdayPersonName
                                                    ? `${event.birthdayPersonName}'s ${event.occasion || 'Event'}`
                                                    : event.occasion ||
                                                      'Customer Event'}
                                            </Typography>

                                            <Chip
                                                label={
                                                    quotation
                                                        ? getQuotationStatusLabel(
                                                              quotation.status,
                                                          )
                                                        : 'Open'
                                                }
                                                color={
                                                    quotation
                                                        ? getQuotationStatusColor(
                                                              quotation.status,
                                                          )
                                                        : 'success'
                                                }
                                                size="small"
                                            />
                                        </Box>

                                        {event.age !== undefined && (
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ mt: 0.5 }}
                                            >
                                                Age: {event.age}
                                            </Typography>
                                        )}

                                        <Divider sx={{ my: 2 }} />

                                        <Stack spacing={1.5}>
                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1,
                                                }}
                                            >
                                                <EventIcon
                                                    color="action"
                                                    fontSize="small"
                                                />

                                                <Typography variant="body2">
                                                    {formatDate(event.eventDate)}
                                                    {event.eventTime
                                                        ? ` • ${event.eventTime}`
                                                        : ''}
                                                </Typography>
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1,
                                                }}
                                            >
                                                <PeopleIcon
                                                    color="action"
                                                    fontSize="small"
                                                />

                                                <Typography variant="body2">
                                                    {event.guestCount ??
                                                        'Not specified'}{' '}
                                                    guests
                                                </Typography>
                                            </Box>

                                            <Box
                                                sx={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    gap: 1,
                                                }}
                                            >
                                                <LocationOnIcon
                                                    color="action"
                                                    fontSize="small"
                                                />

                                                <Typography
                                                    variant="body2"
                                                    sx={{
                                                        overflow: 'hidden',
                                                        textOverflow:
                                                            'ellipsis',
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 2,
                                                        WebkitBoxOrient:
                                                            'vertical',
                                                    }}
                                                >
                                                    {event.venueAddress ||
                                                        'Venue not specified'}
                                                </Typography>
                                            </Box>
                                        </Stack>

                                        <Divider sx={{ my: 2 }} />

                                        <Typography variant="body2">
                                            <strong>Theme:</strong>{' '}
                                            {event.theme || 'Not specified'}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            sx={{ mt: 1 }}
                                        >
                                            <strong>Budget:</strong>{' '}
                                            {formatBudget(event.budget)}
                                        </Typography>

                                        <Typography
                                            variant="body2"
                                            sx={{ mt: 1 }}
                                        >
                                            <strong>Venue type:</strong>{' '}
                                            {event.venueType === 'not-decided'
                                                ? 'Not decided'
                                                : event.venueType ||
                                                  'Not specified'}
                                        </Typography>

                                        {event.quotationDeadline && (
                                            <Typography
                                                variant="body2"
                                                color="text.secondary"
                                                sx={{ mt: 1 }}
                                            >
                                                <strong>
                                                    Quotation deadline:
                                                </strong>{' '}
                                                {formatDate(
                                                    event.quotationDeadline,
                                                )}
                                            </Typography>
                                        )}
                                    </CardContent>

                                    <Box sx={{ px: 2, pb: 2 }}>
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            onClick={() =>
                                                handleOpenEvent(event)
                                            }
                                        >
                                            {quotation
                                                ? 'View Submitted Quotation'
                                                : 'View Event Details'}
                                        </Button>
                                    </Box>
                                </Card>
                            );
                        })}
                    </Box>
                </Box>
            )}

            {/* EVENT DETAILS AND QUOTATION DIALOG */}
            <Dialog
                open={Boolean(selectedEvent)}
                onClose={handleCloseEvent}
                fullWidth
                maxWidth="md"
            >
                {selectedEvent && (
                    <>
                        <DialogTitle>Event Details</DialogTitle>

                        <DialogContent dividers>
                            <Stack spacing={2.5}>
                                {/* EVENT INFORMATION */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 2 }}
                                    >
                                        {selectedEvent.birthdayPersonName
                                            ? `${selectedEvent.birthdayPersonName}'s ${selectedEvent.occasion || 'Event'}`
                                            : selectedEvent.occasion ||
                                              'Customer Event'}
                                    </Typography>

                                    <Stack spacing={1.5}>
                                        <Typography>
                                            <strong>Occasion:</strong>{' '}
                                            {selectedEvent.occasion ||
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Age:</strong>{' '}
                                            {selectedEvent.age ??
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Event date:</strong>{' '}
                                            {formatDate(
                                                selectedEvent.eventDate,
                                            )}
                                        </Typography>

                                        <Typography>
                                            <strong>Event time:</strong>{' '}
                                            {selectedEvent.eventTime ||
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Guest count:</strong>{' '}
                                            {selectedEvent.guestCount ??
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Theme:</strong>{' '}
                                            {selectedEvent.theme ||
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Budget:</strong>{' '}
                                            {formatBudget(
                                                selectedEvent.budget,
                                            )}
                                        </Typography>

                                        <Typography>
                                            <strong>Venue address:</strong>{' '}
                                            {selectedEvent.venueAddress ||
                                                'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Venue type:</strong>{' '}
                                            {selectedEvent.venueType ===
                                            'not-decided'
                                                ? 'Not decided'
                                                : selectedEvent.venueType ||
                                                  'Not specified'}
                                        </Typography>
                                    </Stack>
                                </Box>

                                <Divider />

                                {/* ADDITIONAL REQUIREMENTS */}
                                <Box>
                                    <Typography
                                        sx={{ fontWeight: 600, mb: 1 }}
                                    >
                                        Additional Requirements
                                    </Typography>

                                    <Typography color="text.secondary">
                                        {selectedEvent.additionalRequirements ||
                                            'No additional requirements provided.'}
                                    </Typography>
                                </Box>

                                <Divider />

                                {/* REQUESTED SERVICES */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 1 }}
                                    >
                                        Customer Requested Services
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 2 }}
                                    >
                                        Enter your price for each requested
                                        service. The customer's requested
                                        quantity is automatically included in
                                        the quotation.
                                    </Typography>

                                    {selectedEvent.requestedServices &&
                                    selectedEvent.requestedServices.length >
                                        0 ? (
                                        <Stack spacing={1.5}>
                                            {selectedEvent.requestedServices.map(
                                                (service, index) => {
                                                    const quotationItem =
                                                        requestedServiceItems.find(
                                                            (item) =>
                                                                item.requestedServiceType ===
                                                                service.serviceType,
                                                        );

                                                    return (
                                                        <Card
                                                            key={`${service.serviceType}-${index}`}
                                                            variant="outlined"
                                                            sx={{
                                                                p: 2,
                                                                borderRadius: 2,
                                                                backgroundColor:
                                                                    '#FFF8FB',
                                                            }}
                                                        >
                                                            <Box
                                                                sx={{
                                                                    display:
                                                                        'flex',
                                                                    justifyContent:
                                                                        'space-between',
                                                                    alignItems:
                                                                        'center',
                                                                    flexWrap:
                                                                        'wrap',
                                                                    gap: 1,
                                                                    mb: 1.5,
                                                                }}
                                                            >
                                                                <Typography
                                                                    sx={{
                                                                        fontWeight: 700,
                                                                    }}
                                                                >
                                                                    {getRequestedServiceLabel(
                                                                        service.serviceType,
                                                                    )}
                                                                </Typography>

                                                                <Chip
                                                                    label="Requested"
                                                                    size="small"
                                                                    color="secondary"
                                                                />
                                                            </Box>

                                                            <Typography
                                                                variant="body2"
                                                                color="text.secondary"
                                                            >
                                                                {getRequestedServiceRequirement(
                                                                    service,
                                                                )}
                                                            </Typography>

                                                            {service.notes && (
                                                                <Typography
                                                                    variant="body2"
                                                                    sx={{ mt: 1 }}
                                                                >
                                                                    <strong>
                                                                        Customer
                                                                        notes:
                                                                    </strong>{' '}
                                                                    {service.notes}
                                                                </Typography>
                                                            )}

                                                            <Box
                                                                sx={{
                                                                    display:
                                                                        'grid',
                                                                    gridTemplateColumns:
                                                                        {
                                                                            xs: '1fr',
                                                                            sm: '1fr 1fr',
                                                                        },
                                                                    gap: 2,
                                                                    mt: 2,
                                                                }}
                                                            >
                                                                <TextField
                                                                    fullWidth
                                                                    label="Requested Quantity"
                                                                    value={getRequestedServiceQuantity(
                                                                        service,
                                                                    )}
                                                                    slotProps={{
                                                                        input: {
                                                                            readOnly: true,
                                                                        },
                                                                    }}
                                                                />

                                                                <TextField
                                                                    fullWidth
                                                                    type="number"
                                                                    label="Price per Unit (₹)"
                                                                    placeholder="Enter your price"
                                                                    value={
                                                                        requestedServicePrices[
                                                                            service
                                                                                .serviceType
                                                                        ] ?? ''
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        handleRequestedServicePriceChange(
                                                                            service.serviceType,
                                                                            e.target
                                                                                .value,
                                                                        )
                                                                    }
                                                                    slotProps={{
                                                                        htmlInput:
                                                                            {
                                                                                min: 0,
                                                                                step: 'any',
                                                                            },
                                                                    }}
                                                                />
                                                            </Box>

                                                            <Box
                                                                sx={{
                                                                    display:
                                                                        'flex',
                                                                    justifyContent:
                                                                        'space-between',
                                                                    alignItems:
                                                                        'center',
                                                                    mt: 1.5,
                                                                }}
                                                            >
                                                                <Typography
                                                                    variant="body2"
                                                                    color="text.secondary"
                                                                >
                                                                    Service total
                                                                </Typography>

                                                                <Typography
                                                                    sx={{
                                                                        fontWeight: 700,
                                                                    }}
                                                                >
                                                                    {formatBudget(
                                                                        (quotationItem?.quantity ??
                                                                            getRequestedServiceQuantity(
                                                                                service,
                                                                            )) *
                                                                            (quotationItem?.unitPrice ===
                                                                                undefined ||
                                                                            quotationItem.unitPrice ===
                                                                                ''
                                                                                ? 0
                                                                                : quotationItem.unitPrice),
                                                                    )}
                                                                </Typography>
                                                            </Box>
                                                        </Card>
                                                    );
                                                },
                                            )}
                                        </Stack>
                                    ) : (
                                        <Alert severity="info">
                                            The customer has not requested any
                                            additional services.
                                        </Alert>
                                    )}
                                </Box>

                                <Divider />

                                {/* INSPIRATION IMAGES */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 1 }}
                                    >
                                        Customer Decoration Inspiration Images
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        color="text.secondary"
                                        sx={{ mb: 2 }}
                                    >
                                        Review these images to understand the
                                        customer's preferred decoration style
                                        before preparing your quotation.
                                    </Typography>

                                    {selectedEvent.inspirationImages &&
                                    selectedEvent.inspirationImages.length >
                                        0 ? (
                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: {
                                                    xs: 'repeat(2, minmax(0, 1fr))',
                                                    sm: 'repeat(3, minmax(0, 1fr))',
                                                },
                                                gap: 2,
                                            }}
                                        >
                                            {selectedEvent.inspirationImages.map(
                                                (image, index) => (
                                                    <Box
                                                        key={
                                                            image._id || index
                                                        }
                                                        component="button"
                                                        type="button"
                                                        onClick={() =>
                                                            setPreviewImage(
                                                                image.mediaUrl,
                                                            )
                                                        }
                                                        sx={{
                                                            border: 'none',
                                                            padding: 0,
                                                            background:
                                                                'transparent',
                                                            cursor: 'pointer',
                                                            borderRadius: 2,
                                                            overflow: 'hidden',
                                                            textAlign: 'left',
                                                        }}
                                                    >
                                                        <Box
                                                            component="img"
                                                            src={image.mediaUrl}
                                                            alt={`Customer decoration inspiration ${index + 1}`}
                                                            sx={{
                                                                width: '100%',
                                                                height: 160,
                                                                objectFit:
                                                                    'cover',
                                                                display: 'block',
                                                                borderRadius: 2,
                                                                border: '1px solid',
                                                                borderColor:
                                                                    'divider',
                                                                '&:hover': {
                                                                    opacity: 0.85,
                                                                },
                                                            }}
                                                        />

                                                        <Typography
                                                            variant="caption"
                                                            color="text.secondary"
                                                            sx={{
                                                                display:
                                                                    'block',
                                                                mt: 0.5,
                                                            }}
                                                        >
                                                            Image {index + 1} —
                                                            Click to enlarge
                                                        </Typography>
                                                    </Box>
                                                ),
                                            )}
                                        </Box>
                                    ) : (
                                        <Alert severity="info">
                                            No decoration inspiration images
                                            were uploaded by the customer.
                                        </Alert>
                                    )}
                                </Box>

                                {selectedEvent.quotationDeadline && (
                                    <>
                                        <Divider />

                                        <Typography>
                                            <strong>
                                                Quotation deadline:
                                            </strong>{' '}
                                            {formatDate(
                                                selectedEvent.quotationDeadline,
                                            )}
                                        </Typography>
                                    </>
                                )}

                                <Divider />

                                {/* QUOTATION SECTION */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 1 }}
                                    >
                                        {existingQuotation
                                            ? 'Submitted Quotation'
                                            : 'Submit Your Quotation'}
                                    </Typography>

                                    {existingQuotation ? (
                                        <Card
                                            variant="outlined"
                                            sx={{ p: 2 }}
                                        >
                                            <Stack spacing={2}>
                                                <Alert
                                                    severity={
                                                        existingQuotation.status ===
                                                        'accepted'
                                                            ? 'success'
                                                            : existingQuotation.status ===
                                                                'pending'
                                                              ? 'info'
                                                              : existingQuotation.status ===
                                                                  'rejected'
                                                                ? 'error'
                                                                : 'warning'
                                                    }
                                                >
                                                    Your quotation status is:{' '}
                                                    <strong>
                                                        {getQuotationStatusLabel(
                                                            existingQuotation.status,
                                                        )}
                                                    </strong>
                                                </Alert>

                                                <Typography
                                                    variant="subtitle1"
                                                    sx={{
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    Quotation Items
                                                </Typography>

                                                {existingQuotation.items.map(
                                                    (item, index) => (
                                                        <Box key={index}>
                                                            <Box
                                                                sx={{
                                                                    display:
                                                                        'flex',
                                                                    justifyContent:
                                                                        'space-between',
                                                                    gap: 2,
                                                                }}
                                                            >
                                                                <Box
                                                                    sx={{
                                                                        flex: 1,
                                                                    }}
                                                                >
                                                                    <Typography
                                                                        sx={{
                                                                            fontWeight: 600,
                                                                        }}
                                                                    >
                                                                        {index +
                                                                            1}
                                                                        .{' '}
                                                                        {
                                                                            item.name
                                                                        }
                                                                    </Typography>

                                                                    {item.description && (
                                                                        <Typography
                                                                            variant="body2"
                                                                            color="text.secondary"
                                                                            sx={{
                                                                                mt: 0.5,
                                                                            }}
                                                                        >
                                                                            {
                                                                                item.description
                                                                            }
                                                                        </Typography>
                                                                    )}

                                                                    <Typography
                                                                        variant="body2"
                                                                        color="text.secondary"
                                                                        sx={{
                                                                            mt: 0.5,
                                                                        }}
                                                                    >
                                                                        Quantity:{' '}
                                                                        {
                                                                            item.quantity
                                                                        }{' '}
                                                                        ×{' '}
                                                                        {formatBudget(
                                                                            item.unitPrice,
                                                                        )}
                                                                    </Typography>
                                                                </Box>

                                                                <Typography
                                                                    sx={{
                                                                        fontWeight: 700,
                                                                    }}
                                                                >
                                                                    {formatBudget(
                                                                        item.total ??
                                                                            item.quantity *
                                                                                item.unitPrice,
                                                                    )}
                                                                </Typography>
                                                            </Box>

                                                            {index <
                                                                existingQuotation
                                                                    .items
                                                                    .length -
                                                                    1 && (
                                                                <Divider
                                                                    sx={{
                                                                        mt: 1.5,
                                                                    }}
                                                                />
                                                            )}
                                                        </Box>
                                                    ),
                                                )}

                                                <Divider />

                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent:
                                                            'space-between',
                                                    }}
                                                >
                                                    <Typography>
                                                        Subtotal
                                                    </Typography>

                                                    <Typography
                                                        sx={{
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {formatBudget(
                                                            existingQuotation.subtotal ??
                                                                existingQuotationSubtotal,
                                                        )}
                                                    </Typography>
                                                </Box>

                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent:
                                                            'space-between',
                                                    }}
                                                >
                                                    <Typography>
                                                        Discount
                                                    </Typography>

                                                    <Typography
                                                        sx={{
                                                            fontWeight: 600,
                                                        }}
                                                    >
                                                        {formatBudget(
                                                            existingQuotation.discount,
                                                        )}
                                                    </Typography>
                                                </Box>

                                                <Divider />

                                                <Box
                                                    sx={{
                                                        display: 'flex',
                                                        justifyContent:
                                                            'space-between',
                                                        gap: 2,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="h6"
                                                        sx={{
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        Total Amount
                                                    </Typography>

                                                    <Typography
                                                        variant="h6"
                                                        color="primary"
                                                        sx={{
                                                            fontWeight: 700,
                                                        }}
                                                    >
                                                        {formatBudget(
                                                            existingQuotationTotal,
                                                        )}
                                                    </Typography>
                                                </Box>

                                                {existingQuotation.termsAndConditions && (
                                                    <>
                                                        <Divider />

                                                        <Typography
                                                            sx={{
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            Terms and Conditions
                                                        </Typography>

                                                        <Typography
                                                            variant="body2"
                                                            sx={{
                                                                whiteSpace:
                                                                    'pre-wrap',
                                                            }}
                                                        >
                                                            {
                                                                existingQuotation.termsAndConditions
                                                            }
                                                        </Typography>
                                                    </>
                                                )}

                                                <Divider />

                                                <Typography variant="body2">
                                                    <strong>
                                                        Valid Until:
                                                    </strong>{' '}
                                                    {formatDate(
                                                        existingQuotation.validUntil,
                                                    )}
                                                </Typography>
                                            </Stack>
                                        </Card>
                                    ) : (
                                        <Box
                                            component="form"
                                            onSubmit={handleSubmitQuotation}
                                        >
                                            <Stack spacing={2}>
                                                {quotationError && (
                                                    <Alert severity="error">
                                                        {quotationError}
                                                    </Alert>
                                                )}

                                                <Divider />

                                                <Typography
                                                    variant="subtitle1"
                                                    sx={{
                                                        fontWeight: 700,
                                                    }}
                                                >
                                                    Quotation Items List
                                                </Typography>

                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    Add any extra items that are
                                                    not already listed under
                                                    customer requested services.
                                                </Typography>

                                                {additionalQuotationItems.map(
                                                    (
                                                        { item, index },
                                                        displayIndex,
                                                    ) => (
                                                        <Card
                                                            key={index}
                                                            variant="outlined"
                                                            sx={{ p: 2 }}
                                                        >
                                                            <Stack spacing={2}>
                                                                <Box
                                                                    sx={{
                                                                        display:
                                                                            'flex',
                                                                        justifyContent:
                                                                            'space-between',
                                                                        alignItems:
                                                                            'center',
                                                                    }}
                                                                >
                                                                    <Typography
                                                                        sx={{
                                                                            fontWeight: 600,
                                                                        }}
                                                                    >
                                                                        Additional
                                                                        Item{' '}
                                                                        {displayIndex +
                                                                            1}
                                                                    </Typography>

                                                                    {additionalQuotationItems.length >
                                                                        1 && (
                                                                        <Button
                                                                            color="error"
                                                                            size="small"
                                                                            onClick={() =>
                                                                                handleRemoveItem(
                                                                                    index,
                                                                                )
                                                                            }
                                                                        >
                                                                            Remove
                                                                        </Button>
                                                                    )}
                                                                </Box>

                                                                <TextField
                                                                    fullWidth
                                                                    required
                                                                    label="Item Name"
                                                                    placeholder="e.g. Stage Decoration"
                                                                    value={
                                                                        item.name
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        handleItemChange(
                                                                            index,
                                                                            'name',
                                                                            e.target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />

                                                                <TextField
                                                                    fullWidth
                                                                    label="Item Description"
                                                                    placeholder="Optional details"
                                                                    value={
                                                                        item.description
                                                                    }
                                                                    onChange={(
                                                                        e,
                                                                    ) =>
                                                                        handleItemChange(
                                                                            index,
                                                                            'description',
                                                                            e.target
                                                                                .value,
                                                                        )
                                                                    }
                                                                />

                                                                <Box
                                                                    sx={{
                                                                        display:
                                                                            'grid',
                                                                        gridTemplateColumns:
                                                                            {
                                                                                xs: '1fr',
                                                                                sm: '1fr 1fr',
                                                                            },
                                                                        gap: 2,
                                                                    }}
                                                                >
                                                                    <TextField
                                                                        required
                                                                        type="number"
                                                                        label="Quantity"
                                                                        value={
                                                                            item.quantity
                                                                        }
                                                                        slotProps={{
                                                                            htmlInput:
                                                                                {
                                                                                    min: 1,
                                                                                    step: 1,
                                                                                },
                                                                        }}
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            handleItemChange(
                                                                                index,
                                                                                'quantity',
                                                                                e.target
                                                                                    .value ===
                                                                                ''
                                                                                    ? 0
                                                                                    : Number(
                                                                                          e
                                                                                              .target
                                                                                              .value,
                                                                                      ),
                                                                            )
                                                                        }
                                                                    />

                                                                    <TextField
                                                                        required
                                                                        type="number"
                                                                        label="Unit Price (₹)"
                                                                        placeholder="Enter unit price"
                                                                        value={
                                                                            item.unitPrice
                                                                        }
                                                                        slotProps={{
                                                                            htmlInput:
                                                                                {
                                                                                    min: 0,
                                                                                    step: 0.01,
                                                                                },
                                                                        }}
                                                                        onChange={(
                                                                            e,
                                                                        ) =>
                                                                            handleItemChange(
                                                                                index,
                                                                                'unitPrice',
                                                                                e.target
                                                                                    .value ===
                                                                                ''
                                                                                    ? ''
                                                                                    : Number(
                                                                                          e
                                                                                              .target
                                                                                              .value,
                                                                                      ),
                                                                            )
                                                                        }
                                                                    />
                                                                </Box>

                                                                <Typography
                                                                    variant="body2"
                                                                    color="text.secondary"
                                                                >
                                                                    Item total:{' '}
                                                                    {formatBudget(
                                                                        item.quantity *
                                                                            (item.unitPrice ===
                                                                            ''
                                                                                ? 0
                                                                                : item.unitPrice),
                                                                    )}
                                                                </Typography>
                                                            </Stack>
                                                        </Card>
                                                    ),
                                                )}

                                                <Button
                                                    variant="outlined"
                                                    onClick={handleAddItem}
                                                >
                                                    + Add Another Item
                                                </Button>

                                                <Divider />

                                                {/* PRICE SUMMARY */}
                                                <Card
                                                    variant="outlined"
                                                    sx={{ p: 2 }}
                                                >
                                                    <Stack spacing={2}>
                                                        <Typography
                                                            variant="subtitle1"
                                                            sx={{
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            Quotation Price
                                                            Summary
                                                        </Typography>

                                                        {items.map(
                                                            (item, index) => (
                                                                <Box
                                                                    key={index}
                                                                    sx={{
                                                                        display:
                                                                            'flex',
                                                                        justifyContent:
                                                                            'space-between',
                                                                        gap: 2,
                                                                    }}
                                                                >
                                                                    <Typography
                                                                        variant="body2"
                                                                        color="text.secondary"
                                                                    >
                                                                        {item.name ||
                                                                            `Item ${index + 1}`}{' '}
                                                                        ×{' '}
                                                                        {
                                                                            item.quantity
                                                                        }
                                                                    </Typography>

                                                                    <Typography
                                                                        variant="body2"
                                                                        sx={{
                                                                            fontWeight: 600,
                                                                        }}
                                                                    >
                                                                        {formatBudget(
                                                                            item.quantity *
                                                                                (item.unitPrice ===
                                                                                ''
                                                                                    ? 0
                                                                                    : item.unitPrice),
                                                                        )}
                                                                    </Typography>
                                                                </Box>
                                                            ),
                                                        )}

                                                        <Divider />

                                                        <Box
                                                            sx={{
                                                                display: 'flex',
                                                                justifyContent:
                                                                    'space-between',
                                                            }}
                                                        >
                                                            <Typography>
                                                                Subtotal
                                                            </Typography>

                                                            <Typography
                                                                sx={{
                                                                    fontWeight: 600,
                                                                }}
                                                            >
                                                                {formatBudget(
                                                                    subtotal,
                                                                )}
                                                            </Typography>
                                                        </Box>

                                                        <TextField
                                                            fullWidth
                                                            type="number"
                                                            label="Discount (₹)"
                                                            value={discount}
                                                            onChange={(e) =>
                                                                setDiscount(
                                                                    e.target
                                                                        .value ===
                                                                    ''
                                                                        ? 0
                                                                        : Number(
                                                                              e
                                                                                  .target
                                                                                  .value,
                                                                          ),
                                                                )
                                                            }
                                                            slotProps={{
                                                                htmlInput: {
                                                                    min: 0,
                                                                    max: subtotal,
                                                                    step: 0.01,
                                                                },
                                                            }}
                                                        />

                                                        <Divider />

                                                        <Box
                                                            sx={{
                                                                display: 'flex',
                                                                justifyContent:
                                                                    'space-between',
                                                            }}
                                                        >
                                                            <Typography
                                                                variant="h6"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                Total Amount
                                                            </Typography>

                                                            <Typography
                                                                variant="h6"
                                                                color="primary"
                                                                sx={{
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                {formatBudget(
                                                                    totalAmount,
                                                                )}
                                                            </Typography>
                                                        </Box>
                                                    </Stack>
                                                </Card>

                                                <TextField
                                                    fullWidth
                                                    multiline
                                                    minRows={3}
                                                    label="Terms and Conditions"
                                                    placeholder="Enter payment terms, cancellation policy, etc."
                                                    value={termsAndConditions}
                                                    onChange={(e) =>
                                                        setTermsAndConditions(
                                                            e.target.value,
                                                        )
                                                    }
                                                />

                                                <TextField
                                                    fullWidth
                                                    required
                                                    type="date"
                                                    label="Quotation Valid Until"
                                                    value={validUntil}
                                                    onChange={(e) =>
                                                        setValidUntil(
                                                            e.target.value,
                                                        )
                                                    }
                                                    slotProps={{
                                                        inputLabel: {
                                                            shrink: true,
                                                        },
                                                        htmlInput: {
                                                            min: getTodayDate(),
                                                        },
                                                    }}
                                                    helperText="Your quotation will remain valid until the selected date."
                                                />

                                                <Button
                                                    type="submit"
                                                    variant="contained"
                                                    size="large"
                                                    disabled={submitting}
                                                >
                                                    {submitting ? (
                                                        <>
                                                            <CircularProgress
                                                                size={20}
                                                                color="inherit"
                                                                sx={{ mr: 1 }}
                                                            />
                                                            Submitting...
                                                        </>
                                                    ) : (
                                                        'Submit Quotation'
                                                    )}
                                                </Button>
                                            </Stack>
                                        </Box>
                                    )}
                                </Box>
                            </Stack>
                        </DialogContent>

                        <DialogActions sx={{ px: 3, py: 2 }}>
                            <Button
                                onClick={handleCloseEvent}
                                disabled={submitting}
                            >
                                Close
                            </Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            {/* IMAGE PREVIEW DIALOG */}
            <Dialog
                open={Boolean(previewImage)}
                onClose={() => setPreviewImage(null)}
                fullWidth
                maxWidth="md"
            >
                <DialogTitle>
                    Customer Decoration Inspiration
                </DialogTitle>

                <DialogContent>
                    {previewImage && (
                        <Box
                            component="img"
                            src={previewImage}
                            alt="Customer decoration inspiration"
                            sx={{
                                width: '100%',
                                maxHeight: '75vh',
                                objectFit: 'contain',
                                display: 'block',
                            }}
                        />
                    )}
                </DialogContent>

                <DialogActions>
                    <Button onClick={() => setPreviewImage(null)}>
                        Close
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}

export default OrganizerAvailableEventsPage;