import { Button, Container, Typography } from '@mui/material';

function HomePage() {
  return (
    <Container
      maxWidth="md"
      className="min-h-screen flex flex-col items-center justify-center gap-6"
    >
      <Typography variant="h3" color="primary" sx={{ fontWeight: 700 }}>
        Event Marketplace
      </Typography>

      <Typography variant="body1" color="text.secondary">
        Connecting customers with professional event organizers.
      </Typography>

      <Button variant="contained" color="primary">
        Explore Events
      </Button>
    </Container>
  );
}

export default HomePage;