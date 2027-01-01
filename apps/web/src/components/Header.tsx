
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import { Link, useLocation } from 'react-router-dom';

function Header() {
  const location = useLocation();

  const navButtonSx = {
    color: '#fff',
    px: 2,
    py: 1,
    borderRadius: 2,
    textTransform: 'none',
    fontWeight: 600,
    '&:hover': {
      backgroundColor: 'rgba(255,255,255,0.15)',
    },
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        zIndex: 1200,
        background: 'linear-gradient(110deg, #542044 0%, #8f315f 55%, #d45b72 100%)',
        borderBottom: '1px solid rgba(255,255,255,0.16)',
      }}
    >
      <Toolbar
        sx={{
          width: '100%',
          maxWidth: 1500,
          mx: 'auto',
          px: { xs: 2, sm: 3, md: 5 },
          minHeight: { xs: 68, md: 78 },
          display: 'flex',
          justifyContent: 'space-between',
          gap: 2,
        }}
      >
        {/* Logo */}
        <Box
          component={Link}
          to="/"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            textDecoration: 'none',
            color: '#fff',
            flexShrink: 0,
          }}
        >
          <CelebrationIcon sx={{ fontSize: 34, color: '#ffd0d9' }} />

          <Box>
            <Typography
              component="div"
              sx={{
                fontSize: { xs: 17, sm: 20 },
                fontWeight: 800,
                lineHeight: 1.2,
                color: '#fff',
              }}
            >
              Event Marketplace
            </Typography>

            <Typography
              component="div"
              sx={{
                fontSize: 9,
                letterSpacing: 1.5,
                fontWeight: 700,
                color: '#ffe0e6',
              }}
            >
              MAKE EVERY CELEBRATION SPECIAL
            </Typography>
          </Box>
        </Box>

        {/* Navigation */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'flex-end',
            gap: { xs: 0.5, sm: 1 },
            flexWrap: 'wrap',
          }}
        >
          <Button
            component={Link}
            to="/"
            sx={{
              ...navButtonSx,
              backgroundColor: isActive('/') ? 'rgba(255,255,255,0.17)' : 'transparent',
            }}
          >
            Home
          </Button>

          <Button
            component={Link}
            to="/events"
            sx={{
              ...navButtonSx,
              backgroundColor: isActive('/events') ? 'rgba(255,255,255,0.17)' : 'transparent',
            }}
          >
            Explore Events
          </Button>

          <Button
            component={Link}
            to="/register"
            variant="outlined"
            sx={{
              ml: { xs: 0, sm: 1 },
              px: 2.2,
              py: 0.9,
              borderRadius: 2,
              borderColor: '#ffd0d9',
              color: '#fff',
              fontWeight: 700,
              textTransform: 'none',
              '&:hover': {
                borderColor: '#fff',
                backgroundColor: 'rgba(255,255,255,0.12)',
              },
            }}
          >
            Register
          </Button>

          <Button
            component={Link}
            to="/login"
            variant="contained"
            sx={{
              px: 2.5,
              py: 0.9,
              borderRadius: 2,
              color: '#642344',
              background: 'linear-gradient(110deg, #ffe0e6, #ffbdad)',
              fontWeight: 800,
              textTransform: 'none',
              boxShadow: '0 4px 12px rgba(40,10,30,0.16)',
              '&:hover': {
                background: 'linear-gradient(110deg, #ffd0da, #ffa995)',
              },
            }}
          >
            Login
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
