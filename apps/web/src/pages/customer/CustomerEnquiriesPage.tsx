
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
    Typography,
} from '@mui/material';
import {
    closeEnquiry,
    getMyEnquiries,
    type CustomerEnquiry,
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

const formatServiceName = (service: string) =>
    service
        .split('-')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ');

function CustomerEnquiriesPage() {
    const [enquiries, setEnquiries] = useState<CustomerEnquiry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actionError, setActionError] = useState('');
    const [closingId, setClosingId] = useState<string | null>(null);

    const loadEnquiries = async () => {
        try {
            setError('');
            const data = await getMyEnquiries();
            setEnquiries(data);
        } catch {
            setError('Unable to load your enquiries. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        void loadEnquiries();
    }, []);

    const handleCloseEnquiry = async (enquiryId: string) => {
        const confirmed = window.confirm(
            'Are you sure you want to close this enquiry?',
        );

        if (!confirmed) return;

        try {
            setClosingId(enquiryId);
            setActionError('');
            await closeEnquiry(enquiryId);
            await loadEnquiries();
        } catch {
            setActionError('Unable to close this enquiry. Please try again.');
        } finally {
            setClosingId(null);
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
            <Typography component="h1" variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
                My Enquiries
            </Typography>

            <Typography color="text.secondary" sx={{ mb: 4 }}>
                View and manage your birthday event service enquiries.
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

            {actionError && (
                <Alert severity="error" sx={{ mb: 3 }}>{actionError}</Alert>
            )}

            {!error && enquiries.length === 0 ? (
                <Card sx={{ borderRadius: 3, textAlign: 'center', py: 6 }}>
                    <CardContent>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                            No enquiries yet
                        </Typography>
                        <Typography color="text.secondary" sx={{ mt: 1 }}>
                            Your service enquiries will appear here once you submit them.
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
                                            {formatServiceName(enquiry.serviceType)}
                                        </Typography>
                                        <Typography color="text.secondary" variant="body2">
                                            Submitted on{' '}
                                            {new Date(enquiry.createdAt).toLocaleDateString()}
                                        </Typography>
                                    </Box>

                                    <Chip
                                        label={formatServiceName(enquiry.status)}
                                        color={statusColors[enquiry.status]}
                                        sx={{ fontWeight: 600 }}
                                    />
                                </Stack>

                                <Divider sx={{ my: 2 }} />

                                <Typography variant="subtitle2" color="text.secondary">
                                    Birthday Event
                                </Typography>
                                <Typography sx={{ fontWeight: 600, mt: 0.5 }}>
                                    {enquiry.eventId?.birthdayPersonName || 'Birthday Event'}
                                </Typography>

                                <Typography color="text.secondary" variant="body2">
                                    Theme: {enquiry.eventId?.theme || 'Not specified'}
                                    {' • '}
                                    Date:{' '}
                                    {enquiry.eventId?.eventDate
                                        ? new Date(enquiry.eventId.eventDate).toLocaleDateString()
                                        : 'Not specified'}
                                </Typography>

                                <Typography variant="subtitle2" sx={{ mt: 2 }}>
                                    Your Message
                                </Typography>
                                <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                    {enquiry.message}
                                </Typography>

                                {enquiry.organizerResponse && (
                                    <Box sx={{ mt: 2, p: 2, bgcolor: 'action.hover', borderRadius: 2 }}>
                                        <Typography variant="subtitle2">
                                            Organizer Response
                                        </Typography>
                                        <Typography color="text.secondary" sx={{ mt: 0.5 }}>
                                            {enquiry.organizerResponse}
                                        </Typography>
                                    </Box>
                                )}

                                {enquiry.status === 'pending' ||
                                    enquiry.status === 'responded' ? (
                                    <Box sx={{ mt: 3 }}>
                                        <Button
                                            variant="outlined"
                                            color="error"
                                            disabled={closingId === enquiry._id}
                                            onClick={() => handleCloseEnquiry(enquiry._id)}
                                        >
                                            {closingId === enquiry._id
                                                ? 'Closing...'
                                                : 'Close Enquiry'}
                                        </Button>
                                    </Box>
                                ) : null}
                            </CardContent>
                        </Card>
                    ))}
                </Stack>
            )}
        </Box>
    );
}

export default CustomerEnquiriesPage;
