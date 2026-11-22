
import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';

function Header() {
  return (
    <AppBar position="static" color="inherit" elevation={1}>
      <Toolbar className="flex justify-between">
        <Typography
          variant="h6"
          component={Link}
          to="/"
          color="primary"
          sx={{ textDecoration: 'none', fontWeight: 700 }}
        >
          Event Marketplace
        </Typography>

        <Box className="flex items-center gap-3">
          <Button color="inherit" component={Link} to="/">
            Home
          </Button>
          <Button color="inherit">
            Explore Events
          </Button>
          <Button variant="contained" component={Link} to="/login">
            Login
          </Button>
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default Header;
