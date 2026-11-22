
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { registerUser } from '../services/auth.service';

import {
    Alert,
    Box,
    Button,
    Container,
    MenuItem,
    Paper,
    TextField,
    Typography,
} from '@mui/material';


type AccountType = 'customer' | 'organizer';

interface RegistrationFormData {
    accountType: AccountType;
    fullName: string;
    email: string;
    mobile: string;
    password: string;
    confirmPassword: string;
}

type FieldErrors = Partial<Record<keyof RegistrationFormData, string>>;

function RegisterPage() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState<RegistrationFormData>({
        accountType: 'customer',
        fullName: '',
        email: '',
        mobile: '',
        password: '',
        confirmPassword: '',
    });

    const [errors, setErrors] = useState<FieldErrors>({});
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (
        field: keyof Omit<RegistrationFormData, 'accountType'>,
        value: string,
    ) => {
        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: '',
        }));

        setSubmitted(false);
    };

    const validateForm = (): boolean => {
        const newErrors: FieldErrors = {};

        if (formData.fullName.trim().length < 2) {
            newErrors.fullName = 'Name must contain at least 2 characters.';
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) {
            newErrors.email = 'Please enter a valid email address.';
        }

        if (!/^\d{10}$/.test(formData.mobile)) {
            newErrors.mobile = 'Mobile number must contain exactly 10 digits.';
        }

        if (formData.password.length < 8) {
            newErrors.password = 'Password must contain at least 8 characters.';
        }

        if (formData.confirmPassword !== formData.password) {
            newErrors.confirmPassword = 'Passwords do not match.';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    
const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  if (!validateForm()) return;

  try {
    setSubmitted(false);

    await registerUser({
      fullName: formData.fullName.trim(),
      email: formData.email.trim().toLowerCase(),
      mobile: formData.mobile,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      role: formData.accountType,
    });

    setSubmitted(true);
    setFormData({
      accountType: 'customer',
      fullName: '',
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
    });
    setErrors({});

    setTimeout(() => {
      navigate('/login');
    }, 1500);

  } catch (error) {
    if (axios.isAxiosError(error)) {
      const responseData = error.response?.data;

      if (responseData?.errors) {
        const apiErrors: FieldErrors = {};

        responseData.errors.forEach(
          (item: { field: string; message: string }) => {
            const field = item.field as keyof RegistrationFormData;
            if (field in formData) {
              apiErrors[field] = item.message;
            }
          },
        );

        setErrors(apiErrors);
      } else {
        setErrors({
          email: responseData?.message || 'Registration failed.',
        });
      }
    } else {
      setErrors({
        email: 'Something went wrong. Please try again.',
      });
    }
  }
};


    return (
        <Container
            maxWidth="sm"
            className="min-h-[calc(100vh-128px)] flex items-center justify-center py-10"
        >
            <Paper elevation={3} className="w-full p-8">
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4"
                    noValidate
                >
                    <Box className="text-center mb-2">
                        <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                            Create Account
                        </Typography>
                         {submitted && (
    <Alert severity="success" sx={{ mt: 2, mb: 2 }}>
      Account registered successfully! Redirecting to login...
    </Alert>
  )}
                        <Typography variant="body2" color="text.secondary">
                            Join our Event Marketplace community.
                        </Typography>
                    </Box>

                    <TextField
                        select
                        label="Account Type"
                        value={formData.accountType}
                        onChange={(event) =>
                            setFormData((previous) => ({
                                ...previous,
                                accountType: event.target.value as AccountType,
                            }))
                        }
                        fullWidth
                    >
                        <MenuItem value="customer">Customer</MenuItem>
                        <MenuItem value="organizer">Event Organizer</MenuItem>
                    </TextField>

                    <TextField
                        label="Full Name"
                        value={formData.fullName}
                        onChange={(event) => handleChange('fullName', event.target.value)}
                        error={Boolean(errors.fullName)}
                        helperText={errors.fullName}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Email Address"
                        type="email"
                        value={formData.email}
                        onChange={(event) => handleChange('email', event.target.value)}
                        error={Boolean(errors.email)}
                        helperText={errors.email}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Mobile Number"
                        type="tel"
                        value={formData.mobile}
                        onChange={(event) => handleChange('mobile', event.target.value)}
                        error={Boolean(errors.mobile)}
                        helperText={errors.mobile}
                        slotProps={{
                            htmlInput: {
                                maxLength: 10,
                                inputMode: 'numeric',
                            },
                        }}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(event) => handleChange('password', event.target.value)}
                        error={Boolean(errors.password)}
                        helperText={errors.password}
                        fullWidth
                        required
                    />

                    <TextField
                        label="Confirm Password"
                        type="password"
                        value={formData.confirmPassword}
                        onChange={(event) =>
                            handleChange('confirmPassword', event.target.value)
                        }
                        error={Boolean(errors.confirmPassword)}
                        helperText={errors.confirmPassword}
                        fullWidth
                        required
                    />

                    <Button type="submit" variant="contained" size="large" fullWidth>
                        Create Account
                    </Button>

                    <Typography variant="body2" sx={{ textAlign: 'center' }}>
                        Already have an account?{' '}
                        <Button size="small" href="/login">
                            Sign In
                        </Button>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
}

export default RegisterPage;
