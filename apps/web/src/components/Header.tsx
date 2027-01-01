
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={1}
      sx={{ zIndex: 1200 }}
    >
      <Toolbar
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          minHeight: 72,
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
            color: '#2563eb',
          }}
        >
          <CelebrationIcon sx={{ fontSize: 30 }} />

          <Typography
            variant="h6"
            component="span"
            sx={{ fontWeight: 800 }}
          >
            Event Marketplace
          </Typography>
        </Box>

        {/* Navigation */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Button color="inherit" component={Link} to="/">
            Home
          </Button>

          <Button color="inherit" component={Link} to="/events">
            Explore Events
          </Button>

          <Button
            variant="outlined"
            component={Link}
            to="/register"
            sx={{ fontWeight: 700 }}
          >
            Register
          </Button>

          <Button
            variant="contained"
            component={Link}
            to="/login"
            sx={{ fontWeight: 700 }}
          >
            Login
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
