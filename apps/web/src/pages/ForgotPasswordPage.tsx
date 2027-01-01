
import { useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import CelebrationIcon from '@mui/icons-material/Celebration';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { Link } from 'react-router-dom';

import api from '../services/api';

function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      setLoading(true);

      const response = await api.post('/auth/forgot-password', {
        email: email.trim(),
      });

      setMessage(
        response.data.message ||
          'If an account exists with this email, a password reset link has been sent.',
      );
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          'Unable to process your request. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '75vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
        py: 5,
        bgcolor: '#faf8ff',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 450,
          p: { xs: 3, sm: 5 },
          borderRadius: 4,
          border: '1px solid #eee7f7',
        }}
      >
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <CelebrationIcon sx={{ fontSize: 45, color: '#7c3aed' }} />

          <Typography
            component="h1"
            sx={{ fontSize: 27, fontWeight: 700, mt: 1 }}
          >
            Forgot Password?
          </Typography>

          <Typography color="text.secondary" sx={{ mt: 1 }}>
            Enter your registered email address. We'll send you a link to reset
            your password.
          </Typography>
        </Box>

        {message && <Alert severity="success" sx={{ mb: 2 }}>{message}</Alert>}
        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit}>
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            margin="normal"
            autoComplete="email"
            slotProps={{
              input: {
                startAdornment: (
                  <EmailOutlinedIcon sx={{ mr: 1, color: 'text.secondary' }} />
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading}
            sx={{
              mt: 3,
              py: 1.4,
              borderRadius: 2,
              bgcolor: '#7c3aed',
              '&:hover': { bgcolor: '#6d28d9' },
            }}
          >
            {loading ? <CircularProgress size={24} color="inherit" /> : 'Send Reset Link'}
          </Button>
        </Box>

        <Button
          component={Link}
          to="/login"
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 3, textTransform: 'none' }}
        >
          Back to Login
        </Button>
      </Paper>
    </Box>
  );
}

export default ForgotPasswordPage;
