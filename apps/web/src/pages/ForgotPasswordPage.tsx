
import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  InputAdornment,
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

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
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
    } catch (err: unknown) {
      if (
        typeof err === 'object' &&
        err !== null &&
        'response' in err
      ) {
        const response = (
          err as {
            response?: {
              data?: {
                message?: string;
              };
            };
          }
        ).response;

        setError(
          response?.data?.message ||
            'Unable to process your request. Please try again.',
        );
      } else {
        setError('Unable to process your request. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2.5,
      backgroundColor: '#FFF9F8',
      '& fieldset': {
        borderColor: '#EAD8E2',
      },
      '&:hover fieldset': {
        borderColor: '#D77AA4',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#D94F8B',
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#B83D78',
    },
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: 'calc(100dvh - 158px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        px: 2,
        py: { xs: 5, md: 7 },
        backgroundImage: `
          linear-gradient(
            110deg,
            rgba(75, 25, 65, 0.88),
            rgba(164, 48, 105, 0.70),
            rgba(235, 112, 105, 0.48)
          ),
          url("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=2000&q=90")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 460,
          p: { xs: 3, sm: 4.5 },
          borderRadius: 4,
          backgroundColor: 'rgba(255,255,255,0.97)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(255,255,255,0.85)',
          boxShadow: '0 22px 65px rgba(55, 15, 45, 0.28)',
        }}
      >
        {/* BRAND AND HEADING */}
        <Box sx={{ textAlign: 'center', mb: 3 }}>
          <Box
            sx={{
              width: 66,
              height: 66,
              mx: 'auto',
              mb: 2,
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              background:
                'linear-gradient(135deg, #812B68, #E65391, #F17C69)',
              boxShadow: '0 8px 22px rgba(214, 79, 139, 0.25)',
            }}
          >
            <CelebrationIcon sx={{ fontSize: 36 }} />
          </Box>

          <Typography
            component="div"
            sx={{
              fontSize: 18,
              fontWeight: 800,
              color: '#87315F',
              mb: 2,
            }}
          >
            Event Marketplace
          </Typography>

          <Typography
            component="h1"
            sx={{
              fontSize: { xs: 26, sm: 30 },
              fontWeight: 800,
              color: '#542444',
              mb: 1,
            }}
          >
            Forgot Password?
          </Typography>

          <Typography
            component="p"
            sx={{
              color: '#7B6874',
              fontSize: 14,
              lineHeight: 1.7,
            }}
          >
            Enter your registered email address. We'll send you a
            link to reset your password.
          </Typography>
        </Box>

        {/* SUCCESS AND ERROR MESSAGES */}
        {message && (
          <Alert severity="success" sx={{ mb: 2, borderRadius: 2 }}>
            {message}
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        {/* FORGOT PASSWORD FORM */}
        <Box
          component="form"
          onSubmit={handleSubmit}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
          }}
        >
          <TextField
            fullWidth
            label="Email Address"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
            autoComplete="email"
            sx={fieldSx}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <EmailOutlinedIcon sx={{ color: '#A66A8C' }} />
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading || !email.trim()}
            sx={{
              mt: 1,
              py: 1.5,
              borderRadius: 2.5,
              textTransform: 'none',
              fontSize: 15,
              fontWeight: 700,
              background:
                'linear-gradient(90deg, #812B68, #D94F8B, #F17C69)',
              boxShadow: '0 6px 16px rgba(190, 65, 125, 0.24)',
              '&:hover': {
                background:
                  'linear-gradient(90deg, #692052, #C83E7C, #E66B5E)',
              },
              '&.Mui-disabled': {
                background: '#D8B6C7',
                color: '#fff',
              },
            }}
          >
            {loading ? (
              <CircularProgress size={23} color="inherit" />
            ) : (
              'Send Reset Link'
            )}
          </Button>
        </Box>

        {/* BACK TO LOGIN */}
        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            component={Link}
            to="/login"
            startIcon={<ArrowBackIcon />}
            sx={{
              textTransform: 'none',
              color: '#B83D78',
              fontWeight: 700,
              '&:hover': {
                backgroundColor: '#FFF0F5',
              },
            }}
          >
            Back to Login
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}

export default ForgotPasswordPage;
