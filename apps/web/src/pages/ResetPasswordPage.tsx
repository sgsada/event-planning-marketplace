
import { useState, type FormEvent } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import CelebrationIcon from '@mui/icons-material/Celebration';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import LockResetIcon from '@mui/icons-material/LockReset';

import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../services/api';

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('Password reset token is missing. Please request a new link.');
      return;
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    try {
      setLoading(true);

      await api.post('/auth/reset-password', {
        token,
        password,
        confirmPassword,
      });

      navigate('/login', {
        replace: true,
        state: {
          message:
            'Password reset successful. Please log in with your new password.',
        },
      });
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
            'Unable to reset your password. Please request a new link.',
        );
      } else {
        setError(
          'Unable to reset your password. Please try again.',
        );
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
            Reset Password
          </Typography>

          <Typography
            component="p"
            sx={{
              color: '#7B6874',
              fontSize: 14,
              lineHeight: 1.7,
            }}
          >
            Create a new password to securely access your account.
          </Typography>
        </Box>

        {!token && (
          <Alert severity="warning" sx={{ mb: 2, borderRadius: 2 }}>
            Your password reset link is missing. Please request a new link.
          </Alert>
        )}

        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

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
            label="New Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
            autoComplete="new-password"
            helperText="Use at least 8 characters."
            sx={fieldSx}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockResetIcon sx={{ color: '#A66A8C' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      onClick={() =>
                        setShowPassword((value) => !value)
                      }
                      edge="end"
                      aria-label={
                        showPassword ? 'Hide password' : 'Show password'
                      }
                    >
                      {showPassword ? (
                        <VisibilityOffIcon />
                      ) : (
                        <VisibilityIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <TextField
            fullWidth
            label="Confirm New Password"
            type={showConfirmPassword ? 'text' : 'password'}
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            required
            autoComplete="new-password"
            error={
              confirmPassword.length > 0 &&
              password !== confirmPassword
            }
            helperText={
              confirmPassword.length > 0 &&
              password !== confirmPassword
                ? 'Passwords do not match.'
                : ''
            }
            sx={fieldSx}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <LockResetIcon sx={{ color: '#A66A8C' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword((value) => !value)
                      }
                      edge="end"
                      aria-label={
                        showConfirmPassword
                          ? 'Hide confirm password'
                          : 'Show confirm password'
                      }
                    >
                      {showConfirmPassword ? (
                        <VisibilityOffIcon />
                      ) : (
                        <VisibilityIcon />
                      )}
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />

          <Button
            type="submit"
            fullWidth
            variant="contained"
            disabled={loading || !token}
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
              'Reset Password'
            )}
          </Button>
        </Box>

        <Box sx={{ textAlign: 'center', mt: 3 }}>
          <Button
            component={Link}
            to="/login"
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

export default ResetPasswordPage;
