
import { Box, Container, Typography } from '@mui/material';

function Footer() {
  return (
    <Box
      component="footer"
      sx={{
        py: 3,
        background: 'linear-gradient(110deg, #542044 0%, #8f315f 55%, #d45b72 100%)',
        borderTop: '1px solid rgba(255,255,255,0.15)',
      }}
    >
      <Container maxWidth="lg">
        <Typography
          variant="body2"
          component="div"
          sx={{
            textAlign: 'center',
            color: '#ffe0e6',
            fontSize: 13,
            fontWeight: 500,
            letterSpacing: 0.3,
          }}
        >
          © {new Date().getFullYear()} Event Marketplace. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}

export default Footer;
