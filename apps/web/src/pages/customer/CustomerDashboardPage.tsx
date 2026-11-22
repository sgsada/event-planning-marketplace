
import {
    Box,
    Button,
    Card,
    CardContent,
    Grid,
    Typography,
} from '@mui/material';
import {
    Assignment,
    Description,
    EventAvailable,
    Payments,
} from '@mui/icons-material';

const dashboardStats = [
    {
        title: 'My Enquiries',
        value: '0',
        description: 'Total submitted enquiries',
        icon: <Assignment color="primary" fontSize="large" />,
    },
    {
        title: 'Quotations',
        value: '0',
        description: 'Quotations received',
        icon: <Description color="primary" fontSize="large" />,
    },
    {
        title: 'My Bookings',
        value: '0',
        description: 'Confirmed event bookings',
        icon: <EventAvailable color="primary" fontSize="large" />,
    },
    {
        title: 'Payments',
        value: '₹0',
        description: 'Total payments made',
        icon: <Payments color="primary" fontSize="large" />,
    },
];

function CustomerDashboardPage() {
    return (
        <Box>
            <Box className="mb-8">
                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                    Welcome to Your Dashboard!
                </Typography>
                <Typography color="text.secondary">
                    Manage your events, enquiries and bookings in one place.
                </Typography>
            </Box>

            <Grid container spacing={3}>
                {dashboardStats.map((stat) => (
                    <Grid key={stat.title} size={{ xs: 12, sm: 6, lg: 3 }}>
                        <Card elevation={2}>
                            <CardContent>
                                <Box className="flex items-center justify-between mb-4">
                                    <Typography color="text.secondary">
                                        {stat.title}
                                    </Typography>
                                    {stat.icon}
                                </Box>

                                <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                    {stat.value}
                                </Typography>

                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                    className="mt-2"
                                >
                                    {stat.description}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            <Card elevation={2} className="mt-8">
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 700 }}>
                        Get Started
                    </Typography>

                    <Typography color="text.secondary" className="my-3">
                        Ready to plan your next event? Submit your event requirements
                        and let us help you find the right organizer.
                    </Typography>

                    <Button variant="contained">
                        Submit Event Enquiry
                    </Button>
                </CardContent>
            </Card>
        </Box>
    );
}

export default CustomerDashboardPage;
