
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
} from '@mui/material';

import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import GroupsIcon from '@mui/icons-material/Groups';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EventIcon from '@mui/icons-material/Event';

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

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                formData.email.trim(),
            )
        ) {
            newErrors.email = 'Please enter a valid email address.';
        }

        if (!formData.password) {
            newErrors.password = 'Password is required.';
        }

        setErrors(newErrors);

        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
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
            icon: <EventAvailableIcon sx={{ fontSize: 32 }} />,
            label: 'Find Events',
        },
        {
            icon: <GroupsIcon sx={{ fontSize: 32 }} />,
            label: 'Connect with Organizers',
        },
        {
            icon: <VerifiedUserIcon sx={{ fontSize: 32 }} />,
            label: 'Book Securely',
        },
    ];

    return (
        <Box
            sx={{
                width: '100%',
                minHeight: 'calc(100dvh - 158px)',
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                backgroundImage: `
                    linear-gradient(
                        90deg,
                        rgba(5, 22, 55, 0.88) 0%,
                        rgba(5, 22, 55, 0.58) 48%,
                        rgba(5, 22, 55, 0.30) 100%
                    ),
                    url("https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=2000&q=90")
                `,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundRepeat: 'no-repeat',
                py: { xs: 4, md: 6 },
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
                    gap: { xs: 5, md: 6 },
                }}
            >
                {/* Left promotional content */}
                <Box
                    sx={{
                        color: '#ffffff',
                        maxWidth: 650,
                        py: { xs: 2, md: 4 },
                    }}
                >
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
                            color: '#58b7ff',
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
                            backgroundColor: '#58b7ff',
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
                        Discover trusted event organizers, browse services
                        and book with confidence.
                    </Typography>

                    {/* Marketplace highlights */}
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
                                        border: '1px solid rgba(255,255,255,0.9)',
                                        borderRadius: '50%',
                                        backgroundColor: 'rgba(10, 100, 220, 0.55)',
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
                                    }}
                                >
                                    {item.label}
                                </Typography>
                            </Box>
                        ))}
                    </Box>
                </Box>

                {/* Compact login card */}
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
                            borderRadius: 3,
                            backgroundColor: 'rgba(255,255,255,0.95)',
                            backdropFilter: 'blur(14px)',
                            border: '1px solid rgba(255,255,255,0.8)',
                            boxShadow: '0 20px 60px rgba(0, 20, 60, 0.25)',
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
                            {/* Login heading */}
                            <Box sx={{ textAlign: 'center', mb: 0.5 }}>
                                <Box
                                    sx={{
                                        width: 56,
                                        height: 56,
                                        borderRadius: 2.5,
                                        backgroundColor: '#eaf2ff',
                                        color: '#1764e8',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        mx: 'auto',
                                        mb: 1.5,
                                    }}
                                >
                                    <EventIcon sx={{ fontSize: 34 }} />
                                </Box>

                                <Typography
                                    component="h2"
                                    sx={{
                                        fontSize: { xs: 24, sm: 28 },
                                        fontWeight: 800,
                                        color: '#10234b',
                                        mb: 0.5,
                                    }}
                                >
                                    Welcome Back
                                </Typography>

                                <Typography
                                    component="p"
                                    sx={{
                                        fontSize: 13,
                                        color: '#667085',
                                    }}
                                >
                                    Sign in to your Event Marketplace account
                                </Typography>
                            </Box>

                            {errorMessage && (
                                <Alert severity="error">
                                    {errorMessage}
                                </Alert>
                            )}

                            {/* Email */}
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
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <EmailOutlinedIcon color="action" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        backgroundColor: '#f3f6ff',
                                    },
                                }}
                            />

                            {/* Password */}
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
                                size="small"
                                slotProps={{
                                    input: {
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <LockOutlinedIcon color="action" />
                                            </InputAdornment>
                                        ),
                                    },
                                }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        borderRadius: 2,
                                        backgroundColor: '#f3f6ff',
                                    },
                                }}
                            />

                            {/* Forgot password */}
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
                                        fontWeight: 700,
                                        fontSize: 12,
                                    }}
                                >
                                    Forgot Password?
                                </Button>
                            </Box>

                            {/* Submit */}
                            <Button
                                type="submit"
                                variant="contained"
                                size="large"
                                fullWidth
                                disabled={loading}
                                endIcon={<ArrowForwardIcon />}
                                sx={{
                                    py: 1.2,
                                    borderRadius: 2,
                                    textTransform: 'none',
                                    fontSize: 15,
                                    fontWeight: 700,
                                    background: 'linear-gradient(90deg, #1764e8, #0878f9)',
                                    boxShadow: '0 5px 14px rgba(23,100,232,0.25)',
                                    '&:hover': {
                                        background: 'linear-gradient(90deg, #1254ca, #0568dc)',
                                    },
                                }}
                            >
                                {loading ? 'Signing In...' : 'Sign In'}
                            </Button>

                            {/* Divider */}
                            <Box
                                sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: 2,
                                    color: '#98a2b3',
                                }}
                            >
                                <Box
                                    sx={{
                                        flex: 1,
                                        height: '1px',
                                        backgroundColor: '#dce2ed',
                                    }}
                                />

                                <Typography component="span" variant="body2">
                                    or
                                </Typography>

                                <Box
                                    sx={{
                                        flex: 1,
                                        height: '1px',
                                        backgroundColor: '#dce2ed',
                                    }}
                                />
                            </Box>

                            {/* Registration */}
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
                                        color: '#475467',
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
                                        fontWeight: 700,
                                        fontSize: 13,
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
