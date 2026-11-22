
import { Box, Container, Typography } from '@mui/material';

function Footer() {
  return (
    <Box component="footer" className="border-t border-slate-200 py-6">
      <Container maxWidth="lg">
        <Typography
  variant="body2"
  color="text.secondary"
  sx={{ textAlign: 'center' }}
>
          © {new Date().getFullYear()} Event Marketplace. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
}

export default Footer;
