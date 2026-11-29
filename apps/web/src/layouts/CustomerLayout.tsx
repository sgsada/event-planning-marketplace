
import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  Button,
} from '@mui/material';

import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { logoutUser } from '../services/auth.service';

const menuItems = [
  { label: 'Dashboard', path: '/customer/dashboard' },
  { label: 'My Events', path: '/customer/events' },
  { label: 'Browse Themes', path: '/customer/themes' },
  { label: 'Browse Services', path: '/customer/services' },
  { label: 'My Enquiries', path: '/customer/enquiries' },
  { label: 'My Quotations', path: '/customer/quotations' },
  { label: 'My Bookings', path: '/customer/bookings' },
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
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#f8fafc',
      }}
    >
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
                '&:hover': {
                  backgroundColor: '#EFF6FF',
                },
              }}
            >
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>

        <Box sx={{ px: 2, mt: 'auto', mb: 2 }}>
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

      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            backgroundColor: '#ffffff',
            borderBottom: '1px solid #e2e8f0',
            px: 3,
            py: 2,
          }}
        >
          <Typography variant="h6">
            Customer Portal
          </Typography>
        </Box>

        <Box sx={{ p: 3 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
}

export default CustomerLayout;
