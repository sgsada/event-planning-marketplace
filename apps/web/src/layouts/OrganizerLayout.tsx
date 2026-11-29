
import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
    AppBar,
    Box,
    Button,
    Divider,
    Drawer,
    IconButton,
    List,
    ListItemButton,
    ListItemText,
    Toolbar,
    Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import { logoutUser } from '../services/auth.service';

const drawerWidth = 260;

const menuItems = [
    { label: 'Dashboard', path: '/organizer/dashboard' },
    { label: 'Business Profile', path: '/organizer/profile' },
    { label: 'Services', path: '/organizer/services' },
    { label: 'Gallery', path: '/organizer/gallery' },
    { label: 'Available Events', path: '/organizer/available-events' },
    { label: 'Enquiries', path: '/organizer/enquiries' },
    { label: 'Quotations', path: '/organizer/quotations' },
    { label: 'Bookings', path: '/organizer/bookings' },
    { label: 'Payments', path: '/organizer/payments' },
    { label: 'Reviews', path: '/organizer/reviews' },
];

function OrganizerLayout() {
    const navigate = useNavigate();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = async () => {
        try {
            await logoutUser();
        } finally {
            navigate('/login');
        }
    };

    const drawerContent = (
        <Box>
            <Toolbar>
                <Typography variant="h6" sx={{ fontWeight: 700 }} color="primary">
                    Organizer Portal
                </Typography>
            </Toolbar>

            <Divider />

            <List sx={{ px: 2, py: 2 }}>
                {menuItems.map((item) => (
                    <ListItemButton
                        key={item.path}
                        onClick={() => {
                            navigate(item.path);
                            setMobileOpen(false);
                        }}
                        sx={{
                            borderRadius: 2,
                            mb: 1,
                            '&:hover': { backgroundColor: 'action.hover' },
                        }}
                    >
                        <ListItemText
                            primary={
                                <Typography sx={{ fontWeight: 500 }}>
                                    {item.label}
                                </Typography>
                            }
                        />
                    </ListItemButton>
                ))}
            </List>
        </Box>
    );

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh' }}>
            <AppBar
                position="fixed"
                color="inherit"
                elevation={1}
                sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        edge="start"
                        onClick={() => setMobileOpen(!mobileOpen)}
                        sx={{ mr: 2, display: { md: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>

                    <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
                        Start Event Planning
                    </Typography>

                    <Button color="primary" onClick={handleLogout}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Box
                component="nav"
                sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}
            >
                <Drawer
                    variant="temporary"
                    open={mobileOpen}
                    onClose={() => setMobileOpen(false)}
                    ModalProps={{ keepMounted: true }}
                    sx={{
                        display: { xs: 'block', md: 'none' },
                        '& .MuiDrawer-paper': {
                            width: drawerWidth,
                            boxSizing: 'border-box',
                        },
                    }}
                >
                    {drawerContent}
                </Drawer>

                <Drawer
                    variant="permanent"
                    open
                    sx={{
                        display: { xs: 'none', md: 'block' },
                        '& .MuiDrawer-paper': {
                            width: drawerWidth,
                            boxSizing: 'border-box',
                        },
                    }}
                >
                    {drawerContent}
                </Drawer>
            </Box>

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    minWidth: 0,
                    p: { xs: 2, md: 4 },
                    mt: 8,
                    backgroundColor: 'background.default',
                }}
            >
                <Outlet />
            </Box>
        </Box>
    );
}

export default OrganizerLayout;
