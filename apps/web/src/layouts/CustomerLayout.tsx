
import {
  Box,
  Button,
  Typography,
} from '@mui/material';

import {
  NavLink,
  Outlet,
  useNavigate,
} from 'react-router-dom';

import { logoutUser } from '../services/auth.service';

const menuItems = [
  { label: 'Home', path: '/customer/home' },
  { label: 'My Events', path: '/customer/my-events' },
  { label: 'Decoration Packages', path: '/customer/themes' },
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
        minHeight: '100vh',
        width: '100%',
        background: '#FFF8F6',
      }}
    >
      {/* Marketplace Header */}
      <Box
        sx={{
          width: '100%',
          background:
            'linear-gradient(110deg, #7B2D62 0%, #B84278 48%, #EF806B 100%)',
          color: '#ffffff',
        }}
      >
        <Box
          sx={{
            width: '100%',
            boxSizing: 'border-box',
            minHeight: 88,
            px: { xs: 2, sm: 4, md: 6 },
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 2,
          }}
        >
          <Box
            onClick={() => navigate('/customer/home')}
            sx={{ cursor: 'pointer' }}
          >
            <Typography
              sx={{
                fontSize: { xs: 21, sm: 28 },
                fontWeight: 800,
                letterSpacing: '-0.8px',
                color: '#ffffff',
              }}
            >
              Event Marketplace
            </Typography>

            <Typography
              sx={{
                fontSize: 11,
                fontWeight: 500,
                letterSpacing: 2,
                color: '#FFE4EC',
                mt: 0.3,
              }}
            >
              MAKE EVERY CELEBRATION SPECIAL
            </Typography>
          </Box>

          <Button
            onClick={handleLogout}
            sx={{
              color: '#8B315C',
              backgroundColor: '#ffffff',
              borderRadius: '30px',
              px: 3,
              py: 1,
              fontWeight: 700,
              textTransform: 'none',
              flexShrink: 0,
              '&:hover': {
                backgroundColor: '#FFF0F5',
              },
            }}
          >
            Logout
          </Button>
        </Box>
      </Box>

      {/* Customer Navigation */}
      <Box
        component="nav"
        sx={{
          width: '100%',
          backgroundColor: '#ffffff',
          boxShadow: '0 3px 12px rgba(80, 35, 55, 0.06)',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            px: { xs: 1, sm: 3, md: 5 },
            gap: { xs: 0.5, md: 1 },
            overflowX: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              display: 'none',
            },
          }}
        >
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end
              style={{ textDecoration: 'none' }}
            >
              {({ isActive }) => (
                <Button
                  className={isActive ? 'active' : ''}
                  sx={{
                    flexShrink: 0,
                    minWidth: 'auto',
                    px: { xs: 1.5, md: 2.5 },
                    py: 2,
                    my: 0.75,
                    borderRadius: '10px',
                    color: isActive ? '#ffffff' : '#625466',
                    background: isActive
                      ? 'linear-gradient(110deg, #A63D70, #E46E79)'
                      : 'transparent',
                    boxShadow: isActive
                      ? '0 4px 10px rgba(166, 61, 112, 0.22)'
                      : 'none',
                    fontSize: { xs: 12, sm: 13 },
                    fontWeight: 650,
                    textTransform: 'none',
                    whiteSpace: 'nowrap',

                    '&:hover': {
                      background: isActive
                        ? 'linear-gradient(110deg, #A63D70, #E46E79)'
                        : '#FFF0F5',
                      color: isActive ? '#ffffff' : '#A63D70',
                    },
                  }}
                >
                  {item.label}
                </Button>
              )}
            </NavLink>
          ))}
        </Box>
      </Box>

      {/* Page Content */}
      <Box
        component="main"
        sx={{
          width: '100%',
          minHeight: 'calc(100vh - 150px)',
          boxSizing: 'border-box',
          px: { xs: 2, sm: 3, md: 5, lg: 6 },
          py: { xs: 3, md: 4 },
        }}
      >
        <Outlet />
      </Box>
    </Box>
  );
}

export default CustomerLayout;
