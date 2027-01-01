
import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

import {
  Alert,
  Box,
  Button,
  Paper,
  TextField,
  Typography,
  InputAdornment,
  IconButton,
} from '@mui/material';

import CelebrationIcon from '@mui/icons-material/Celebration';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import GroupsIcon from '@mui/icons-material/Groups';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

import { loginUser } from '../services/auth.service';

interface LoginFormData {
  email: string;
  password: string;
}

function LoginPage() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<LoginFormData>({
    email: '',
    password: '',
  });

  const [errors, setErrors] = useState<Partial<LoginFormData>>({});
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (field: keyof LoginFormData, value: string) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: '',
    }));

    setErrorMessage('');
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<LoginFormData> = {};

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setErrorMessage('');

      const response = await loginUser({
        email: formData.email.trim().toLowerCase(),
        password: formData.password,
      });

      const user = response.data.user;

      if (user.role === 'customer') {
        navigate('/customer/home');
      } else if (user.role === 'organizer') {
        navigate('/organizer/dashboard');
      } else {
        setErrorMessage(
          'Your account does not have access to this portal.',
        );
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        setErrorMessage(
          error.response?.data?.message ||
            'Login failed. Please check your credentials.',
        );
      } else {
        setErrorMessage('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const highlights = [
    {
      icon: <EventAvailableIcon sx={{ fontSize: 30 }} />,
      label: 'Find Events',
    },
    {
      icon: <GroupsIcon sx={{ fontSize: 30 }} />,
      label: 'Connect with Organizers',
    },
    {
      icon: <VerifiedUserIcon sx={{ fontSize: 30 }} />,
      label: 'Book Securely',
    },
  ];

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2.5,
      backgroundColor: '#fff8fa',
      '& fieldset': {
        borderColor: '#ead5df',
      },
      '&:hover fieldset': {
        borderColor: '#c45a88',
      },
      '&.Mui-focused fieldset': {
        borderColor: '#a43c76',
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: '#a43c76',
    },
  };

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: 'calc(100dvh - 158px)',
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
        backgroundImage: `
          linear-gradient(
            105deg,
            rgba(91, 35, 83, 0.91) 0%,
            rgba(151, 48, 105, 0.76) 52%,
            rgba(235, 111, 105, 0.55) 100%
          ),
          url("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=2000&q=90")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        py: { xs: 5, md: 6 },
        px: { xs: 2, sm: 3, md: 5 },
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1400,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1.1fr 0.9fr',
          },
          alignItems: 'center',
          gap: { xs: 5, md: 7 },
        }}
      >
        {/* LEFT SIDE */}
        <Box
          sx={{
            color: '#fff',
            maxWidth: 650,
            py: { xs: 1, md: 3 },
          }}
        >
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              mb: 3,
              borderRadius: 10,
              backgroundColor: 'rgba(255,255,255,0.17)',
              border: '1px solid rgba(255,255,255,0.35)',
            }}
          >
            <CelebrationIcon sx={{ fontSize: 18 }} />
            <Typography component="span" sx={{ fontSize: 13, fontWeight: 600 }}>
              DISCOVER • CELEBRATE • ENJOY
            </Typography>
          </Box>

          <Typography
            component="h1"
            sx={{
              fontSize: {
                xs: 38,
                sm: 50,
                md: 60,
                lg: 68,
              },
              lineHeight: 1.12,
              fontWeight: 800,
              mb: 0.5,
              textShadow: '0 3px 12px rgba(0,0,0,0.2)',
            }}
          >
            Your Perfect Event
          </Typography>

          <Typography
            component="div"
            sx={{
              fontSize: {
                xs: 42,
                sm: 54,
                md: 66,
                lg: 72,
              },
              lineHeight: 1.1,
              fontWeight: 800,
              color: '#ffb1c9',
              mb: 2.5,
              textShadow: '0 3px 12px rgba(0,0,0,0.2)',
            }}
          >
            Starts Here
          </Typography>

          <Box
            sx={{
              width: 140,
              height: 5,
              borderRadius: 5,
              background: 'linear-gradient(90deg, #f16b9c, #ffab8e)',
              mb: 3,
            }}
          />

          <Typography
            component="p"
            sx={{
              fontSize: { xs: 16, md: 18 },
              lineHeight: 1.8,
              maxWidth: 550,
              color: 'rgba(255,255,255,0.96)',
              mb: 4,
            }}
          >
            Discover beautiful decorations, explore creative event
            themes and connect with professional event organisers
            to bring your dream celebration to life.
          </Typography>

          {/* HIGHLIGHTS */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: { xs: 1, sm: 2 },
              maxWidth: 540,
            }}
          >
            {highlights.map((item) => (
              <Box
                key={item.label}
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  textAlign: 'center',
                  gap: 1.2,
                  px: 0.5,
                }}
              >
                <Box
                  sx={{
                    width: { xs: 58, sm: 68 },
                    height: { xs: 58, sm: 68 },
                    border: '1px solid rgba(255,255,255,0.75)',
                    borderRadius: '50%',
                    background:
                      'linear-gradient(135deg, rgba(190,65,125,0.85), rgba(239,125,111,0.8))',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </Box>

                <Typography
                  component="div"
                  sx={{
                    fontWeight: 700,
                    fontSize: { xs: 12, sm: 14 },
                    lineHeight: 1.4,
                    color: '#fff',
                  }}
                >
                  {item.label}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {/* RIGHT SIDE - LOGIN CARD */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            width: '100%',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              width: '100%',
              maxWidth: 420,
              p: { xs: 2.5, sm: 3, md: 3.5 },
              borderRadius: 3.5,
              backgroundColor: 'rgba(255,255,255,0.97)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.85)',
              boxShadow: '0 20px 60px rgba(80,20,60,0.25)',
            }}
          >
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
              }}
            >
              {/* BRAND */}
              <Box sx={{ textAlign: 'center', mb: 0.5 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    mb: 2,
                  }}
                >
                  <CelebrationIcon
                    sx={{ fontSize: 30, color: '#a43c76' }}
                  />

                  <Typography
                    component="span"
                    sx={{
                      fontSize: 19,
                      fontWeight: 800,
                      color: '#873268',
                    }}
                  >
                    Event Marketplace
                  </Typography>
                </Box>

                <Typography
                  component="h2"
                  sx={{
                    fontSize: { xs: 25, sm: 28 },
                    fontWeight: 800,
                    color: '#49243f',
                    mb: 0.5,
                  }}
                >
                  Welcome Back
                </Typography>

                <Typography
                  component="p"
                  sx={{
                    fontSize: 13,
                    color: '#766474',
                  }}
                >
                  Sign in to your Event Marketplace account
                </Typography>
              </Box>

              {errorMessage && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {errorMessage}
                </Alert>
              )}

              {/* EMAIL */}
              <TextField
                label="Email Address"
                type="email"
                value={formData.email}
                onChange={(event) =>
                  handleChange('email', event.target.value)
                }
                error={Boolean(errors.email)}
                helperText={errors.email}
                fullWidth
                required
                size="small"
                autoComplete="email"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <EmailOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={fieldSx}
              />

              {/* PASSWORD */}
              <TextField
                label="Password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={(event) =>
                  handleChange('password', event.target.value)
                }
                error={Boolean(errors.password)}
                helperText={errors.password}
                fullWidth
                required
                size="small"
                autoComplete="current-password"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          type="button"
                          onClick={() =>
                            setShowPassword((previous) => !previous)
                          }
                          edge="end"
                          aria-label={
                            showPassword
                              ? 'Hide password'
                              : 'Show password'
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
                sx={fieldSx}
              />

              {/* FORGOT PASSWORD */}
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                }}
              >
                <Button
                  component={Link}
                  to="/forgot-password"
                  size="small"
                  sx={{
                    textTransform: 'none',
                    color: '#a43c76',
                    fontWeight: 700,
                    fontSize: 12,
                    '&:hover': {
                      color: '#e36b83',
                    },
                  }}
                >
                  Forgot Password?
                </Button>
              </Box>

              {/* SIGN IN */}
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={loading}
                endIcon={<ArrowForwardIcon />}
                sx={{
                  py: 1.3,
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontSize: 15,
                  fontWeight: 700,
                  background:
                    'linear-gradient(90deg, #96376f, #c64b83, #ed806f)',
                  boxShadow: '0 5px 14px rgba(164,60,118,0.25)',
                  '&:hover': {
                    background:
                      'linear-gradient(90deg, #7e2c60, #ad3d73, #dc6c62)',
                  },
                  '&.Mui-disabled': {
                    background: '#d9a5bd',
                    color: '#fff',
                  },
                }}
              >
                {loading ? 'Signing In...' : 'Sign In'}
              </Button>

              {/* DIVIDER */}
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  color: '#a99aa5',
                  my: 0.5,
                }}
              >
                <Box
                  sx={{
                    flex: 1,
                    height: '1px',
                    backgroundColor: '#eadde4',
                  }}
                />

                <Typography component="span" variant="body2">
                  or
                </Typography>

                <Box
                  sx={{
                    flex: 1,
                    height: '1px',
                    backgroundColor: '#eadde4',
                  }}
                />
              </Box>

              {/* REGISTER LINK */}
              <Box
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontSize: 13,
                    color: '#675765',
                  }}
                >
                  Don't have an account?
                </Typography>

                <Button
                  size="small"
                  component={Link}
                  to="/register"
                  sx={{
                    textTransform: 'none',
                    color: '#a43c76',
                    fontWeight: 700,
                    fontSize: 13,
                    '&:hover': {
                      color: '#e36b83',
                    },
                  }}
                >
                  Create Account
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

export default LoginPage;
