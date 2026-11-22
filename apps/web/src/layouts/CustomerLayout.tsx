import { Box, Drawer, List, ListItemButton, ListItemText, Toolbar, Typography } from '@mui/material';
import { NavLink, Outlet } from 'react-router-dom';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/auth.service';

const menuItems = [
    { label: 'Dashboard', path: '/customer/dashboard' },
    { label: 'My Birthday Events', path: '/customer/events' },
    { label: 'Birthday Themes', path: '/customer/themes' },
    { label: 'My Enquiries', path: '/customer/enquiries' },
    { label: 'My Quotations', path: '/customer/quotations' },
    { label: 'My Bookings', path: '/customer/bookings' },
    { label: 'Payments', path: '/customer/payments' },
    { label: 'My Reviews', path: '/customer/reviews' },
];

function CustomerLayout() {
    const navigate = useNavigate();
    const handleLogout = async () => {
        try {
            await logoutUser();
            navigate('/login', { replace: true });
        } catch (error) {
            console.error('Logout failed:', error);
        }
    };
    return (
        <Box className="flex min-h-screen bg-slate-50">
            <Drawer
                variant="permanent"
                sx={{
                    width: 250,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: 250,
                        boxSizing: 'border-box',
                        position: 'relative',
                    },
                }}
            >
                <Toolbar>
                    <Typography
    variant="h6"
    color="primary"
    sx={{ fontWeight: 700 }}
>
                        Event Marketplace
                    </Typography>
                </Toolbar>

                <List>
                    {menuItems.map((item) => (
                        <ListItemButton
                            key={item.path}
                            component={NavLink}
                            to={item.path}
                            sx={{
                                '&.active': {
                                    backgroundColor: '#DBEAFE',
                                    color: '#1D4ED8',
                                },
                            }}
                        >
                            <ListItemText primary={item.label} />
                        </ListItemButton>
                    ))}
                </List>
                <Box className="px-4 mt-auto mb-4">
    <Button
        variant="outlined"
        color="error"
        fullWidth
        onClick={handleLogout}
    >
        Logout
    </Button>
</Box>
            </Drawer>

            <Box className="flex-1 min-w-0">
                <Box className="bg-white border-b border-slate-200 px-6 py-4">
                    <Typography variant="h6">
                        Customer Portal
                    </Typography>
                </Box>

                <Box className="p-6">
                    <Outlet />
                </Box>
            </Box>
        </Box>
    );
}

export default CustomerLayout;