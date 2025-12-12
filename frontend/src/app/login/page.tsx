'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
    Box,
    TextField,
    Button,
    Typography,
    Alert,
    Container,
    Grid,
    Paper,
    InputAdornment,
    IconButton,
    Link,
} from '@mui/material';
import {
    MonitorHeart as ECGIcon,
    Person as PersonIcon,
    Lock as LockIcon,
    Visibility,
    VisibilityOff,
    Google as GoogleIcon,
} from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';
import { useSnackbar } from 'notistack';

export default function LoginPage() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const { login, ssoLogin } = useAuth();
    const router = useRouter();
    const { enqueueSnackbar } = useSnackbar();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await login(username, password);
            enqueueSnackbar('Login successful!', { variant: 'success' });
            router.push('/dashboard');
        } catch (err: any) {
            const errorMessage = err.response?.data?.detail || 'Login failed. Please check your credentials.';
            setError(errorMessage);
            enqueueSnackbar(errorMessage, { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSSOLogin = () => {
        ssoLogin();
    };

    return (
        <Box
            sx={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                backgroundImage: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)', // Light professional background
                p: 2,
            }}
        >
            <Paper
                elevation={24}
                sx={{
                    display: 'flex',
                    maxWidth: 900,
                    width: '100%',
                    borderRadius: 4,
                    overflow: 'hidden',
                    flexDirection: { xs: 'column', md: 'row' }, // Stack on mobile, split on desktop
                }}
            >
                {/* Left Side - Branding (Compact) */}
                <Box
                    sx={{
                        flex: 1,
                        bgcolor: '#1e3a8a', // Deep Navy
                        color: 'white',
                        p: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        position: 'relative',
                        backgroundImage: 'linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%)',
                        overflow: 'hidden',
                    }}
                >
                    {/* Decorative Elements */}
                    <Box
                        sx={{
                            position: 'absolute',
                            top: -50,
                            left: -50,
                            width: 150,
                            height: 150,
                            borderRadius: '50%',
                            bgcolor: 'rgba(255,255,255,0.05)',
                        }}
                    />
                    <Box
                        sx={{
                            position: 'absolute',
                            bottom: -50,
                            right: -50,
                            width: 150,
                            height: 150,
                            borderRadius: '50%',
                            bgcolor: 'rgba(56, 189, 248, 0.1)',
                        }}
                    />

                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 4, position: 'relative', zIndex: 1 }}>
                        <Box sx={{ color: '#10b981', mr: 2 }}>
                            <ECGIcon sx={{ fontSize: 40 }} />
                        </Box>
                        <Typography variant="h5" fontWeight={700}>
                            MedTech
                        </Typography>
                    </Box>

                    <Typography variant="h3" fontWeight={700} sx={{ mb: 2, lineHeight: 1.2, position: 'relative', zIndex: 1 }}>
                        Welcome <br /> Back
                    </Typography>

                    <Typography variant="body1" sx={{ opacity: 0.8, lineHeight: 1.6, position: 'relative', zIndex: 1 }}>
                        Securely access the Advanced Cardiac Analysis System for real-time patient monitoring.
                    </Typography>
                </Box>

                {/* Right Side - Login Form */}
                <Box
                    sx={{
                        flex: 1.2,
                        p: 6,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        bgcolor: 'background.paper',
                    }}
                >
                    <Typography component="h1" variant="h5" fontWeight={700} color="text.primary" sx={{ mb: 1 }}>
                        Sign In
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 4 }}>
                        Enter your credentials to continue
                    </Typography>

                    {error && (
                        <Alert severity="error" sx={{ width: '100%', mb: 3 }}>
                            {error}
                        </Alert>
                    )}

                    <Box component="form" noValidate onSubmit={handleSubmit}>
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            id="username"
                            label="Username"
                            name="username"
                            autoComplete="username"
                            autoFocus
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PersonIcon color="action" fontSize="small" />
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            margin="normal"
                            required
                            fullWidth
                            name="password"
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            id="password"
                            autoComplete="current-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            InputProps={{
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <LockIcon color="action" fontSize="small" />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton
                                            aria-label="toggle password visibility"
                                            onClick={() => setShowPassword(!showPassword)}
                                            edge="end"
                                            size="small"
                                        >
                                            {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                            sx={{ mb: 3 }}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            variant="contained"
                            size="large"
                            disabled={loading}
                            sx={{
                                py: 1.5,
                                fontSize: '0.95rem',
                                fontWeight: 600,
                                background: 'linear-gradient(90deg, #2563eb 0%, #1e40af 100%)',
                                textTransform: 'none',
                                boxShadow: 'none',
                                '&:hover': {
                                    boxShadow: '0 4px 12px rgba(37, 99, 235, 0.2)',
                                }
                            }}
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </Button>

                        <Box sx={{ display: 'flex', alignItems: 'center', my: 3 }}>
                            <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                            <Typography variant="caption" sx={{ px: 2, color: 'text.secondary' }}>
                                OR
                            </Typography>
                            <Box sx={{ flex: 1, height: '1px', bgcolor: 'divider' }} />
                        </Box>

                        <Button
                            fullWidth
                            variant="outlined"
                            startIcon={<GoogleIcon />}
                            onClick={handleSSOLogin}
                            sx={{
                                py: 1.2,
                                color: 'text.primary',
                                borderColor: 'divider',
                                textTransform: 'none',
                                '&:hover': {
                                    bgcolor: 'grey.50',
                                    borderColor: 'grey.300',
                                },
                            }}
                        >
                            Sign in with SSO
                        </Button>
                    </Box>
                </Box>
            </Paper>
        </Box>
    );
}
