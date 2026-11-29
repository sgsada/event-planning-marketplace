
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
    MenuItem,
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
    type CreateEventQuotationPayload,
} from '../../services/quotation.service';
import {
    getMyOrganizerServices,
    type OrganizerService,
} from '../../services/organizer-service.service';

interface AvailableEvent {
    _id: string;
    birthdayPersonName?: string;
    age?: number;
    eventDate?: string;
    eventTime?: string;
    venueAddress?: string;
    guestCount?: number;
    theme?: string;
    budget?: number;
    venueType?: 'indoor' | 'outdoor' | 'not-decided';
    additionalRequirements?: string;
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
    unitPrice: number;
}

const getDefaultValidityDate = (): string => {
    const date = new Date();
    date.setDate(date.getDate() + 7);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const getTodayDate = (): string => {
    const date = new Date();

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

function OrganizerAvailableEventsPage() {
    const [events, setEvents] = useState<AvailableEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const [selectedEvent, setSelectedEvent] =
        useState<AvailableEvent | null>(null);

    // Organiser services
    const [services, setServices] = useState<OrganizerService[]>([]);
    const [servicesLoading, setServicesLoading] = useState(false);
    const [servicesError, setServicesError] = useState('');

    // Quotation form
    const [selectedServiceId, setSelectedServiceId] = useState('');
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');

    const [items, setItems] = useState<QuotationFormItem[]>([
        {
            name: '',
            description: '',
            quantity: 1,
            unitPrice: 0,
        },
    ]);

    const [discount, setDiscount] = useState(0);
    const [termsAndConditions, setTermsAndConditions] = useState('');
    const [validUntil, setValidUntil] = useState(getDefaultValidityDate());

    const [submitting, setSubmitting] = useState(false);
    const [quotationError, setQuotationError] = useState('');
    const [quotationSuccess, setQuotationSuccess] = useState(false);

    const fetchAvailableEvents = useCallback(async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get<AvailableEventsResponse>(
                '/events/available',
            );

            setEvents(response.data.data ?? []);
        } catch (err: unknown) {
            const error = err as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setError(
                error.response?.data?.message ||
                    'Unable to load available events. Please try again.',
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void fetchAvailableEvents();
    }, [fetchAvailableEvents]);

    // Load the organiser's services for the quotation form.
    useEffect(() => {
        const fetchServices = async () => {
            try {
                setServicesLoading(true);
                setServicesError('');

                const serviceData = await getMyOrganizerServices();

                setServices(serviceData.filter((service) => service.isActive));
            } catch (err: unknown) {
                const error = err as {
                    response?: {
                        data?: {
                            message?: string;
                        };
                    };
                };

                setServicesError(
                    error.response?.data?.message ||
                        'Unable to load your services. Please try again.',
                );
            } finally {
                setServicesLoading(false);
            }
        };

        void fetchServices();
    }, []);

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

        return `₹${budget.toLocaleString('en-IN')}`;
    };

    const subtotal = items.reduce(
        (total, item) => total + item.quantity * item.unitPrice,
        0,
    );

    const totalAmount = Math.max(0, subtotal - discount);

    const resetQuotationForm = () => {
        setSelectedServiceId('');
        setTitle('');
        setDescription('');

        setItems([
            {
                name: '',
                description: '',
                quantity: 1,
                unitPrice: 0,
            },
        ]);

        setDiscount(0);
        setTermsAndConditions('');
        setValidUntil(getDefaultValidityDate());

        setQuotationError('');
        setQuotationSuccess(false);
    };

    const handleOpenEvent = (event: AvailableEvent) => {
        resetQuotationForm();
        setSelectedEvent(event);
    };

    const handleCloseEvent = () => {
        if (submitting) return;

        setSelectedEvent(null);
        resetQuotationForm();
    };

    const handleAddItem = () => {
        setItems((previousItems) => [
            ...previousItems,
            {
                name: '',
                description: '',
                quantity: 1,
                unitPrice: 0,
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

    const handleSubmitQuotation = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!selectedEvent) return;

        setQuotationError('');
        setQuotationSuccess(false);

        if (!selectedServiceId) {
            setQuotationError('Please select one of your active services.');
            return;
        }

        if (!title.trim() || !description.trim()) {
            setQuotationError('Please enter a quotation title and description.');
            return;
        }

        if (description.trim().length < 10) {
            setQuotationError(
                'Quotation description must contain at least 10 characters.',
            );
            return;
        }

        if (
            items.length === 0 ||
            items.some(
                (item) =>
                    !item.name.trim() ||
                    item.quantity < 1 ||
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
                organizerServiceId: selectedServiceId,
                title: title.trim(),
                description: description.trim(),
                items: items.map((item) => ({
                    name: item.name.trim(),
                    description: item.description.trim() || undefined,
                    quantity: item.quantity,
                    unitPrice: item.unitPrice,
                })),
                discount,
                termsAndConditions:
                    termsAndConditions.trim() || undefined,
                validUntil: new Date(
                    `${validUntil}T23:59:59`,
                ).toISOString(),
            };

            await createEventQuotation(payload);

            setQuotationSuccess(true);
        } catch (err: unknown) {
            const error = err as {
                response?: {
                    data?: {
                        message?: string;
                    };
                };
            };

            setQuotationError(
                error.response?.data?.message ||
                    'Unable to submit your quotation. Please try again.',
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Box sx={{ width: '100%' }}>
            {/* Page heading */}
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

            {/* Error message */}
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

            {/* Loading and event list */}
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
                    <CardContent
                        sx={{
                            py: 6,
                            textAlign: 'center',
                        }}
                    >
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
                        {events.map((event) => (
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
                                            justifyContent: 'space-between',
                                            alignItems: 'flex-start',
                                            gap: 1,
                                        }}
                                    >
                                        <Typography
                                            variant="h6"
                                            sx={{ fontWeight: 700 }}
                                        >
                                            {event.birthdayPersonName
                                                ? `${event.birthdayPersonName}'s Birthday`
                                                : 'Birthday Event'}
                                        </Typography>

                                        <Chip
                                            label="Open"
                                            color="success"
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
                                                    textOverflow: 'ellipsis',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 2,
                                                    WebkitBoxOrient: 'vertical',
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

                                    <Typography variant="body2" sx={{ mt: 1 }}>
                                        <strong>Budget:</strong>{' '}
                                        {formatBudget(event.budget)}
                                    </Typography>

                                    <Typography variant="body2" sx={{ mt: 1 }}>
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
                                            {formatDate(event.quotationDeadline)}
                                        </Typography>
                                    )}
                                </CardContent>

                                <Box sx={{ px: 2, pb: 2 }}>
                                    <Button
                                        fullWidth
                                        variant="contained"
                                        onClick={() => handleOpenEvent(event)}
                                    >
                                        View Event Details
                                    </Button>
                                </Box>
                            </Card>
                        ))}
                    </Box>
                </Box>
            )}

            {/* Event details and quotation dialog */}
            <Dialog
                open={Boolean(selectedEvent)}
                onClose={handleCloseEvent}
                fullWidth
                maxWidth="md"
            >
                {selectedEvent && (
                    <>
                        <DialogTitle>
                            Event Details
                        </DialogTitle>

                        <DialogContent dividers>
                            <Stack spacing={2.5}>
                                {/* Event information */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 2 }}
                                    >
                                        {selectedEvent.birthdayPersonName
                                            ? `${selectedEvent.birthdayPersonName}'s Birthday`
                                            : 'Birthday Event'}
                                    </Typography>

                                    <Stack spacing={1.5}>
                                        <Typography>
                                            <strong>Age:</strong>{' '}
                                            {selectedEvent.age ?? 'Not specified'}
                                        </Typography>

                                        <Typography>
                                            <strong>Event date:</strong>{' '}
                                            {formatDate(selectedEvent.eventDate)}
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
                                            {formatBudget(selectedEvent.budget)}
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

                                {selectedEvent.quotationDeadline && (
                                    <Typography>
                                        <strong>
                                            Quotation deadline:
                                        </strong>{' '}
                                        {formatDate(
                                            selectedEvent.quotationDeadline,
                                        )}
                                    </Typography>
                                )}

                                <Divider />

                                {/* Quotation form */}
                                <Box>
                                    <Typography
                                        variant="h6"
                                        sx={{ fontWeight: 700, mb: 1 }}
                                    >
                                        Submit Your Quotation
                                    </Typography>

                                    <Typography
                                        color="text.secondary"
                                        variant="body2"
                                        sx={{ mb: 2 }}
                                    >
                                        Prepare your service proposal and send
                                        your quotation directly to this event.
                                    </Typography>

                                    {quotationSuccess ? (
                                        <Alert severity="success">
                                            Your quotation has been submitted
                                            successfully for this event.
                                        </Alert>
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

                                                {servicesError && (
                                                    <Alert
                                                        severity="error"
                                                        action={
                                                            <Button
                                                                color="inherit"
                                                                size="small"
                                                                onClick={async () => {
                                                                    try {
                                                                        setServicesLoading(true);
                                                                        setServicesError('');

                                                                        const data =
                                                                            await getMyOrganizerServices();

                                                                        setServices(
                                                                            data.filter(
                                                                                (service) =>
                                                                                    service.isActive,
                                                                            ),
                                                                        );
                                                                    } catch {
                                                                        setServicesError(
                                                                            'Unable to load your services. Please try again.',
                                                                        );
                                                                    } finally {
                                                                        setServicesLoading(false);
                                                                    }
                                                                }}
                                                            >
                                                                Retry
                                                            </Button>
                                                        }
                                                    >
                                                        {servicesError}
                                                    </Alert>
                                                )}

                                                <TextField
                                                    select
                                                    fullWidth
                                                    required
                                                    label="Select Your Service"
                                                    value={selectedServiceId}
                                                    onChange={(e) =>
                                                        setSelectedServiceId(
                                                            e.target.value,
                                                        )
                                                    }
                                                    disabled={servicesLoading}
                                                    helperText="Select the active service you are offering for this event."
                                                >
                                                    {services.map((service) => (
                                                        <MenuItem
                                                            key={service._id}
                                                            value={service._id}
                                                        >
                                                            {service.serviceName}
                                                        </MenuItem>
                                                    ))}
                                                </TextField>

                                                {!servicesLoading &&
                                                    services.length === 0 &&
                                                    !servicesError && (
                                                        <Alert severity="warning">
                                                            You do not have any
                                                            active services.
                                                            Please add or
                                                            activate a service
                                                            before submitting a
                                                            quotation.
                                                        </Alert>
                                                    )}

                                                {servicesLoading && (
                                                    <Box
                                                        sx={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: 1,
                                                        }}
                                                    >
                                                        <CircularProgress
                                                            size={20}
                                                        />
                                                        <Typography
                                                            variant="body2"
                                                            color="text.secondary"
                                                        >
                                                            Loading your
                                                            services...
                                                        </Typography>
                                                    </Box>
                                                )}

                                                <TextField
                                                    fullWidth
                                                    required
                                                    label="Quotation Title"
                                                    placeholder="e.g. Complete Birthday Decoration Package"
                                                    value={title}
                                                    onChange={(e) =>
                                                        setTitle(e.target.value)
                                                    }
                                                />

                                                <TextField
                                                    fullWidth
                                                    required
                                                    multiline
                                                    minRows={3}
                                                    label="Quotation Description"
                                                    placeholder="Describe the services and arrangements you are offering..."
                                                    value={description}
                                                    onChange={(e) =>
                                                        setDescription(
                                                            e.target.value,
                                                        )
                                                    }
                                                />

                                                <Divider />

                                                <Typography
                                                    variant="subtitle1"
                                                    sx={{ fontWeight: 700 }}
                                                >
                                                    Quotation Items
                                                </Typography>

                                                {items.map((item, index) => (
                                                    <Card
                                                        key={index}
                                                        variant="outlined"
                                                        sx={{ p: 2 }}
                                                    >
                                                        <Stack spacing={2}>
                                                            <Box
                                                                sx={{
                                                                    display: 'flex',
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
                                                                    Item{' '}
                                                                    {index + 1}
                                                                </Typography>

                                                                {items.length >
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
                                                                value={item.name}
                                                                onChange={(e) =>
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
                                                                onChange={(e) =>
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
                                                                    display: 'grid',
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
                                                                            Number(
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
                                                                            Number(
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
                                                                {(
                                                                    item.quantity *
                                                                    item.unitPrice
                                                                ).toLocaleString(
                                                                    'en-IN',
                                                                    {
                                                                        style: 'currency',
                                                                        currency:
                                                                            'INR',
                                                                    },
                                                                )}
                                                            </Typography>
                                                        </Stack>
                                                    </Card>
                                                ))}

                                                <Button
                                                    variant="outlined"
                                                    onClick={handleAddItem}
                                                >
                                                    + Add Another Item
                                                </Button>

                                                <Divider />

                                                {/* Price summary */}
                                                <Card
                                                    variant="outlined"
                                                    sx={{ p: 2 }}
                                                >
                                                    <Stack spacing={2}>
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
                                                                    Number(
                                                                        e.target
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
                                                    disabled={
                                                        submitting ||
                                                        servicesLoading ||
                                                        services.length === 0
                                                    }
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
                            {quotationSuccess && (
                                <Button
                                    variant="contained"
                                    onClick={handleCloseEvent}
                                >
                                    Done
                                </Button>
                            )}

                            {!quotationSuccess && (
                                <Button
                                    onClick={handleCloseEvent}
                                    disabled={submitting}
                                >
                                    Close
                                </Button>
                            )}
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
}

export default OrganizerAvailableEventsPage;
