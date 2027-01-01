
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

import {
  Alert,
  Box,
  Button,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  Typography,
} from '@mui/material';

import CelebrationIcon from '@mui/icons-material/Celebration';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import GroupsIcon from '@mui/icons-material/Groups';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import PersonIcon from '@mui/icons-material/Person';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { registerUser } from '../services/auth.service';

interface RegistrationFormData {
  firstName: string;
  lastName: string;
  email: string;
  countryCode: string;
  mobile: string;
  password: string;
  confirmPassword: string;
}

type EditableField = keyof RegistrationFormData;

type FieldErrors = Partial<
  Record<keyof RegistrationFormData, string>
>;

const initialForm: RegistrationFormData = {
  firstName: '',
  lastName: '',
  email: '',
  countryCode: '+91',
  mobile: '',
  password: '',
  confirmPassword: '',
};

const plum = '#843568';
const pink = '#c34f83';
const coral = '#ed806d';

const strongPassword =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s])\S{8,}$/;

function RegisterPage() {
  const navigate = useNavigate();

  const [formData, setFormData] =
    useState<RegistrationFormData>(initialForm);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

  const passwordsMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;

  const passwordChecks = {
    length: formData.password.length >= 8,
    uppercase: /[A-Z]/.test(formData.password),
    lowercase: /[a-z]/.test(formData.password),
    number: /\d/.test(formData.password),
    special: /[^A-Za-z0-9\s]/.test(formData.password),
  };

  const passwordIsStrong = strongPassword.test(formData.password);

  const handleChange = (
    field: EditableField,
    value: string,
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [field]: '',
      ...(field === 'password' ? { confirmPassword: '' } : {}),
    }));

    setSubmitted(false);
    setErrorMessage('');
  };

  const validateForm = (): boolean => {
    const newErrors: FieldErrors = {};

    if (formData.firstName.trim().length < 2) {
      newErrors.firstName =
        'First name must contain at least 2 characters.';
    }

    if (formData.lastName.trim().length < 2) {
      newErrors.lastName =
        'Last name must contain at least 2 characters.';
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim(),
      )
    ) {
      newErrors.email =
        'Please enter a valid email address.';
    }

    if (!/^\d{10}$/.test(formData.mobile)) {
      newErrors.mobile =
        'Mobile number must contain exactly 10 digits.';
    }

    if (!passwordIsStrong) {
      newErrors.password =
        'Password does not meet all the strength requirements.';
    }

    if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword =
        'Passwords do not match.';
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);
      setSubmitted(false);
      setErrorMessage('');

      await registerUser({
        fullName: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        email: formData.email.trim().toLowerCase(),
        mobile: `${formData.countryCode}${formData.mobile}`,
        password: formData.password,
        confirmPassword: formData.confirmPassword,
        role: 'customer',
      });

      setSubmitted(true);
      setFormData(initialForm);
      setErrors({});
      setShowPassword(false);
      setShowConfirmPassword(false);

      setTimeout(() => {
        navigate('/login');
      }, 1500);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const responseData = error.response?.data;

        if (Array.isArray(responseData?.errors)) {
          const apiErrors: FieldErrors = {};

          responseData.errors.forEach(
            (item: { field: string; message: string }) => {
              const field =
                item.field as keyof RegistrationFormData;

              if (field in initialForm) {
                apiErrors[field] = item.message;
              }
            },
          );

          setErrors(apiErrors);
        } else {
          setErrorMessage(
            responseData?.message || 'Registration failed.',
          );
        }
      } else {
        setErrorMessage(
          'Something went wrong. Please try again.',
        );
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
      label: 'Explore Services',
    },
    {
      icon: <VerifiedUserIcon sx={{ fontSize: 30 }} />,
      label: 'Create Your Celebration',
    },
  ];

  const fieldSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      backgroundColor: '#fff7f8',
      '& fieldset': {
        borderColor: '#ead5df',
      },
      '&:hover fieldset': {
        borderColor: pink,
      },
      '&.Mui-focused fieldset': {
        borderColor: plum,
      },
    },
    '& .MuiInputLabel-root.Mui-focused': {
      color: plum,
    },
  };

  const requirementSx = (valid: boolean) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 0.6,
    fontSize: 11,
    color: valid ? '#16834a' : '#81717d',
  });

  return (
    <Box
      sx={{
        width: '100%',
        minHeight: 'calc(100dvh - 158px)',
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        overflow: 'hidden',
        backgroundImage: `
          linear-gradient(
            100deg,
            rgba(66, 25, 62, 0.91) 0%,
            rgba(119, 43, 91, 0.76) 50%,
            rgba(190, 75, 105, 0.48) 100%
          ),
          url("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=2000&q=90")
        `,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
        py: { xs: 4, md: 5 },
        px: { xs: 2, sm: 3, md: 5 },
      }}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1500,
          mx: 'auto',
          display: 'grid',
          gridTemplateColumns: {
            xs: '1fr',
            md: '1fr 0.9fr',
          },
          alignItems: 'center',
          gap: { xs: 4, md: 6 },
        }}
      >
        {/* LEFT PROMOTIONAL CONTENT */}
        <Box
          sx={{
            color: '#ffffff',
            maxWidth: 650,
            py: { xs: 2, md: 4 },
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
              border: '1px solid rgba(255,255,255,0.45)',
              backgroundColor: 'rgba(255,255,255,0.13)',
            }}
          >
            <CelebrationIcon sx={{ fontSize: 18 }} />
            <Typography component="span" sx={{ fontSize: 13, fontWeight: 600 }}>
              MAKE EVERY CELEBRATION SPECIAL
            </Typography>
          </Box>

          <Typography
            component="h1"
            sx={{
              fontSize: {
                xs: '2.3rem',
                sm: '3rem',
                md: '3.5rem',
                lg: '4.2rem',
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
                xs: '2.7rem',
                sm: '3.4rem',
                md: '4rem',
                lg: '4.5rem',
              },
              lineHeight: 1.1,
              fontWeight: 800,
              color: '#ffb4c9',
              mb: 2.5,
              textShadow: '0 3px 12px rgba(0,0,0,0.2)',
            }}
          >
            Starts Here
          </Typography>

          <Box
            sx={{
              width: 150,
              height: 5,
              borderRadius: 5,
              background: `linear-gradient(90deg, ${pink}, ${coral})`,
              mb: 3,
            }}
          />

          <Typography
            component="p"
            sx={{
              fontSize: { xs: '1rem', md: '1.2rem' },
              lineHeight: 1.7,
              maxWidth: 550,
              color: 'rgba(255,255,255,0.96)',
              mb: 4,
            }}
          >
            Discover beautiful decorations, explore creative event
            themes and book services for your dream celebration.
          </Typography>

          {/* MARKETPLACE HIGHLIGHTS */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
              gap: { xs: 1, sm: 2 },
              maxWidth: 550,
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
                    border: '1px solid rgba(255,255,255,0.8)',
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #a63d78, #ed806d)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 8px 22px rgba(0,0,0,0.15)',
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

        {/* REGISTRATION CARD */}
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
              maxWidth: 460,
              p: { xs: 2.5, sm: 3, md: 3.5 },
              borderRadius: 3.5,
              backgroundColor: 'rgba(255,255,255,0.97)',
              backdropFilter: 'blur(14px)',
              border: '1px solid rgba(255,255,255,0.85)',
              boxShadow: '0 20px 60px rgba(55,15,45,0.28)',
            }}
          >
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
              }}
            >
              {/* BRAND AND HEADING */}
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
                    sx={{ fontSize: 32, color: pink }}
                  />

                  <Typography
                    component="span"
                    sx={{
                      fontSize: 19,
                      fontWeight: 800,
                      color: plum,
                    }}
                  >
                    Event Marketplace
                  </Typography>
                </Box>

                <Typography
                  component="h2"
                  sx={{
                    fontSize: { xs: 24, sm: 28 },
                    fontWeight: 800,
                    color: '#49243f',
                    mb: 0.5,
                  }}
                >
                  Create Customer Account
                </Typography>

                <Typography
                  component="p"
                  sx={{
                    fontSize: 13,
                    color: '#81717d',
                  }}
                >
                  Join our Event Marketplace community
                </Typography>
              </Box>

              {submitted && (
                <Alert severity="success" sx={{ borderRadius: 2 }}>
                  Account registered successfully! Redirecting to login...
                </Alert>
              )}

              {errorMessage && (
                <Alert severity="error" sx={{ borderRadius: 2 }}>
                  {errorMessage}
                </Alert>
              )}

              {/* FIRST NAME */}
              <TextField
                label="First Name"
                value={formData.firstName}
                onChange={(event) =>
                  handleChange('firstName', event.target.value)
                }
                error={Boolean(errors.firstName)}
                helperText={errors.firstName}
                fullWidth
                required
                size="small"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={fieldSx}
              />

              {/* LAST NAME */}
              <TextField
                label="Last Name"
                value={formData.lastName}
                onChange={(event) =>
                  handleChange('lastName', event.target.value)
                }
                error={Boolean(errors.lastName)}
                helperText={errors.lastName}
                fullWidth
                required
                size="small"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <PersonIcon color="action" />
                      </InputAdornment>
                    ),
                  },
                }}
                sx={fieldSx}
              />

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

              {/* MOBILE NUMBER AND COUNTRY CODE */}
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: '105px 1fr',
                  gap: 1,
                }}
              >
                <TextField
                  select
                  label="Code"
                  value={formData.countryCode}
                  onChange={(event) => {
                    setFormData((previous) => ({
                      ...previous,
                      countryCode: event.target.value,
                    }));
                    setErrors((previous) => ({
                      ...previous,
                      mobile: '',
                    }));
                  }}
                  size="small"
                  sx={fieldSx}
                >
                  <MenuItem value="+91">🇮🇳 +91</MenuItem>
                  <MenuItem value="+1">🇺🇸 +1</MenuItem>
                  <MenuItem value="+44">🇬🇧 +44</MenuItem>
                  <MenuItem value="+61">🇦🇺 +61</MenuItem>
                  <MenuItem value="+971">🇦🇪 +971</MenuItem>
                </TextField>

                <TextField
                  label="Mobile Number"
                  type="tel"
                  value={formData.mobile}
                  onChange={(event) =>
                    handleChange(
                      'mobile',
                      event.target.value.replace(/\D/g, '').slice(0, 10),
                    )
                  }
                  error={Boolean(errors.mobile)}
                  helperText={errors.mobile}
                  fullWidth
                  required
                  size="small"
                  autoComplete="tel-national"
                  slotProps={{
                    input: {
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneOutlinedIcon color="action" />
                        </InputAdornment>
                      ),
                    },
                    htmlInput: {
                      maxLength: 10,
                      inputMode: 'numeric',
                    },
                  }}
                  sx={fieldSx}
                />
              </Box>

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
                autoComplete="new-password"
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
                sx={fieldSx}
              />

              {/* PASSWORD REQUIREMENTS */}
              <Box
                sx={{
                  mt: -0.5,
                  mb: 0.5,
                  px: 1,
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 0.6,
                }}
              >
                <Typography sx={requirementSx(passwordChecks.length)}>
                  {passwordChecks.length ? '✓' : '○'} At least 8 characters
                </Typography>

                <Typography sx={requirementSx(passwordChecks.uppercase)}>
                  {passwordChecks.uppercase ? '✓' : '○'} Uppercase letter
                </Typography>

                <Typography sx={requirementSx(passwordChecks.lowercase)}>
                  {passwordChecks.lowercase ? '✓' : '○'} Lowercase letter
                </Typography>

                <Typography sx={requirementSx(passwordChecks.number)}>
                  {passwordChecks.number ? '✓' : '○'} One number
                </Typography>

                <Typography sx={requirementSx(passwordChecks.special)}>
                  {passwordChecks.special ? '✓' : '○'} Special character
                </Typography>
              </Box>

              {/* CONFIRM PASSWORD */}
              <TextField
                label="Confirm Password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(event) =>
                  handleChange('confirmPassword', event.target.value)
                }
                error={
                  Boolean(errors.confirmPassword) ||
                  (formData.confirmPassword.length > 0 && !passwordsMatch)
                }
                helperText={
                  errors.confirmPassword ||
                  (formData.confirmPassword.length > 0
                    ? passwordsMatch
                      ? 'Passwords matched!'
                      : 'Passwords do not match.'
                    : '')
                }
                fullWidth
                required
                size="small"
                autoComplete="new-password"
                slotProps={{
                  input: {
                    startAdornment: (
                      <InputAdornment position="start">
                        <LockOutlinedIcon color="action" />
                      </InputAdornment>
                    ),
                    endAdornment: (
                      <InputAdornment position="end">
                        {passwordsMatch && (
                          <CheckCircleIcon
                            sx={{ color: '#16a34a', mr: 0.5 }}
                          />
                        )}

                        <IconButton
                          type="button"
                          onClick={() =>
                            setShowConfirmPassword(
                              (previous) => !previous,
                            )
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
                sx={{
                  ...fieldSx,
                  ...(passwordsMatch && {
                    '& .MuiFormHelperText-root': {
                      color: '#16a34a',
                    },
                  }),
                }}
              />

              {/* SUBMIT */}
              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disabled={
                  loading ||
                  !passwordIsStrong ||
                  !formData.confirmPassword ||
                  !passwordsMatch
                }
                sx={{
                  mt: 0.5,
                  py: 1.3,
                  borderRadius: 2,
                  textTransform: 'none',
                  fontSize: 15,
                  fontWeight: 700,
                  background: `linear-gradient(90deg, ${plum}, ${pink}, ${coral})`,
                  boxShadow: '0 5px 14px rgba(163,57,113,0.25)',
                  '&:hover': {
                    background: 'linear-gradient(90deg, #6e2858, #ad3e72, #d96d60)',
                  },
                  '&.Mui-disabled': {
                    background: '#d9a9c0',
                    color: '#fff',
                  },
                }}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </Button>

              {/* LOGIN LINK */}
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
                    color: '#655563',
                  }}
                >
                  Already have an account?
                </Typography>

                <Button
                  size="small"
                  component={Link}
                  to="/login"
                  sx={{
                    textTransform: 'none',
                    color: plum,
                    fontWeight: 700,
                    fontSize: 13,
                    '&:hover': {
                      backgroundColor: '#fbedf3',
                    },
                  }}
                >
                  Sign In
                </Button>
              </Box>
            </Box>
          </Paper>
        </Box>
      </Box>
    </Box>
  );
}

export default RegisterPage;
