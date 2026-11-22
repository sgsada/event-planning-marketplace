import { useState, type FormEvent } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

import {
    Alert,
    Box,
    Button,
    Container,
    Paper,
    TextField,
    Typography,
} from '@mui/material';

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

    const handleChange = (
        field: keyof LoginFormData,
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

        if (!validateForm()) {
            return;
        }

        try {
            setLoading(true);
            setErrorMessage('');

            const response = await loginUser({
                email: formData.email.trim().toLowerCase(),
                password: formData.password,
            });

            const user = response.data.user;

            if (user.role === 'customer') {
                navigate('/customer/dashboard');
            } else if (user.role === 'organizer') {
                navigate('/organizer/dashboard');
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

    return (
        <Container
            maxWidth="sm"
            className="min-h-[calc(100vh-128px)] flex items-center justify-center py-10"
        >
            <Paper elevation={3} className="w-full p-8">
                <Box
                    component="form"
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-5"
                    noValidate
                >
                    <Box className="text-center">
                        <Typography variant="h4" color="primary" sx={{ fontWeight: 700 }}>
                            Welcome Back
                        </Typography>

                        <Typography variant="body2" color="text.secondary">
                            Sign in to your Event Marketplace account.
                        </Typography>
                    </Box>

                    {errorMessage && (
                        <Alert severity="error">
                            {errorMessage}
                        </Alert>
                    )}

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
                    />

                    <TextField
                        label="Password"
                        type="password"
                        value={formData.password}
                        onChange={(event) =>
                            handleChange('password', event.target.value)
                        }
                        error={Boolean(errors.password)}
                        helperText={errors.password}
                        fullWidth
                        required
                    />

                    <Button
                        type="submit"
                        variant="contained"
                        size="large"
                        fullWidth
                        disabled={loading}
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </Button>

                    <Typography variant="body2" sx={{ textAlign: 'center' }}>
                        Don't have an account?{' '}
                        <Button
                            size="small"
                            component={Link}
                            to="/register"
                        >
                            Create Account
                        </Button>
                    </Typography>
                </Box>
            </Paper>
        </Container>
    );
}

export default LoginPage;