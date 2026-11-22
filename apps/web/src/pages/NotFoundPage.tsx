import { Button, Container, Typography } from '@mui/material';
import { Link } from 'react-router-dom';

function NotFoundPage() {
  return (
    <Container className="min-h-screen flex flex-col items-center justify-center gap-4">
      <Typography variant="h3">404</Typography>

      <Typography variant="body1" color="text.secondary">
        Sorry, the page you're looking for doesn't exist.
      </Typography>

      <Button component={Link} to="/" variant="contained">
        Go Home
      </Button>
    </Container>
  );
}

export default NotFoundPage;