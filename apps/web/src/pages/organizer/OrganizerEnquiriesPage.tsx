
import { useEffect, useState } from 'react';
import {
    Alert,
    Box,
    Button,
    Card,
    CardContent,
    Chip,
    CircularProgress,
    Divider,
    Stack,
    TextField,
    Typography,
} from '@mui/material';

import {
    getMyOrganizerEnquiries,
    respondToOrganizerEnquiry,
    type OrganizerEnquiry,
    type EnquiryStatus,
} from '../../services/enquiry.service';

const statusColors: Record<
    EnquiryStatus,
    'default' | 'info' | 'success' | 'error' | 'warning'
> = {
    pending: 'warning',
    responded: 'info',
    accepted: 'success',
    rejected: 'error',
    closed: 'default',
};

function OrganizerEnquiriesPage() {
    const [enquiries, setEnquiries] = useState<OrganizerEnquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [responseDrafts, setResponseDrafts] = useState<
        Record<string, string>
    >({});
    const [submittingId, setSubmittingId] = useState<string | null>(null);

    const loadEnquiries = async () => {
        try {
            setError('');
            const data = await getMyOrganizerEnquiries();
            setEnquiries(data);
        } catch {
            setError('Unable to load enquiries. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadEnquiries();
    }, []);

    const handleRespond = async (enquiryId: string) => {
        const response = responseDrafts[enquiryId]?.trim() || '';

        if (response.length < 10) {
            setActionError('Your response must contain at least 10 characters.');
            return;
        }

        try {
            setSubmittingId(enquiryId);
            setActionError('');

            await respondToOrganizerEnquiry(enquiryId, response);

            setResponseDrafts((previous) => ({
                ...previous,
                [enquiryId]: '',
            }));

            await loadEnquiries();
        } catch {
            setActionError('Unable to submit your response. Please try again.');
        } finally {
            setSubmittingId(null);
        }
    };

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Typography
                component="h1"
                variant="h4"
                sx={{ fontWeight: 700 }}
                gutterBottom
            >
                Customer Enquiries
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 4 }}>
                View customer requests for your birthday planning services and respond
                to their enquiries.
            </Typography>

            {error && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {error}
                </Alert>
            )}

            {actionError && (
                <Alert severity="error" sx={{ mb: 3 }}>
                    {actionError}
                </Alert>
            )}

            {!error && enquiries.length === 0 ? (
                <Card sx={{ borderRadius: 3, textAlign: 'center', py: 6 }}>
                    <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            No enquiries yet
                        </Typography>

                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            Customer enquiries assigned to your services will appear here.
                        </Typography>
                    </CardContent>
                </Card>
            ) : (
                <Stack spacing={3}>
                    {enquiries.map((enquiry) => (
                        <Card key={enquiry._id} sx={{ borderRadius: 3 }}>
                            <CardContent sx={{ p: 3 }}>
                                <Stack
                                    direction="column"
                                    spacing={2}
                                    sx={{
                                        flexDirection: { xs: 'column', sm: 'row' },
                                        justifyContent: 'space-between',
                                        alignItems: { xs: 'flex-start', sm: 'center' },
                                    }}
                                >
                                    <Box>
                                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                            {enquiry.customerId?.fullName || 'Customer'}
                                        </Typography>

                                        <Typography variant="body2" color="text.secondary">
                                            Submitted on{' '}
                                            {new Date(enquiry.createdAt).toLocaleDateString('en-IN')}
                                        </Typography>
                                    </Box>

                                    <Chip
                                        label={enquiry.status.toUpperCase()}
                                        color={statusColors[enquiry.status]}
                                        sx={{ fontWeight: 600 }}
                                    />
                                </Stack>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle2" color="text.secondary">
                                    Customer Contact
                                </Typography>

                                <Typography variant="body2" sx={{ mt: 0.5 }}>
                                    Email: {enquiry.customerId?.email || 'Not available'}
                                </Typography>

                                <Typography variant="body2">
                                    Mobile: {enquiry.customerId?.mobile || 'Not available'}
                                </Typography>

                                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
                                    Requested Service
                                </Typography>

                                <Typography sx={{ fontWeight: 600, mt: 0.5 }}>
                                    {enquiry.serviceType
                                        .split('-')
                                        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                                        .join(' ')}
                                </Typography>

                                <Typography variant="subtitle2" color="text.secondary" sx={{ mt: 2 }}>
                                    Birthday Event
                                </Typography>

                                <Typography sx={{ fontWeight: 600, mt: 0.5 }}>
                                    {enquiry.eventId?.birthdayPersonName || 'Birthday Event'}
                                </Typography>

                                <Typography variant="body2" color="text.secondary">
                                    Theme: {enquiry.eventId?.theme || 'Not specified'}
                                    {' • '}
                                    Date:{' '}
                                    {enquiry.eventId?.eventDate
                                        ? new Date(enquiry.eventId.eventDate).toLocaleDateString('en-IN')
                                        : 'Not specified'}
                                </Typography>

                                {enquiry.eventId?.guestCount !== undefined && (
                                    <Typography variant="body2" color="text.secondary">
                                        Guests: {enquiry.eventId.guestCount}
                                    </Typography>
                                )}

                                {enquiry.eventId?.venueAddress && (
                                    <Typography variant="body2" color="text.secondary">
                                        Venue: {enquiry.eventId.venueAddress}
                                    </Typography>
                                )}

                                <Typography variant="subtitle2" sx={{ mt: 2 }}>
                                    Customer Message
                                </Typography>

                                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                    {enquiry.message}
                                </Typography>

                                {enquiry.organizerResponse && (
                                    <Box
                                        sx={{
                                            mt: 2,
                                            p: 2,
                                            bgcolor: 'action.hover',
                                            borderRadius: 2,
                                        }}
                                    >
                                        <Typography variant="subtitle2">
                                            Your Response
                                        </Typography>

                                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                            {enquiry.organizerResponse}
                                        </Typography>
                                    </Box>
                                )}

                                {enquiry.status === 'pending' && (
                                    <Box sx={{ mt: 3 }}>
                                        <TextField
                                            fullWidth
                                            multiline
                                            rows={3}
                                            label="Write your response"
                                            placeholder="Thank the customer and explain how you can help..."
                                            value={responseDrafts[enquiry._id] || ''}
                                            onChange={(event) =>
                                                setResponseDrafts((previous) => ({
                                                    ...previous,
                                                    [enquiry._id]: event.target.value,
                                                }))
                                            }
                                        />

                                        <Button
                                            variant="contained"
                                            sx={{ mt: 2 }}
                                            disabled={submittingId === enquiry._id}
                                            onClick={() => void handleRespond(enquiry._id)}
                                        >
                                            {submittingId === enquiry._id
                                                ? 'Sending...'
                                                : 'Send Response'}
                                        </Button>
                                    </Box>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            )}
        </Box>
    );
}

export default OrganizerEnquiriesPage;
