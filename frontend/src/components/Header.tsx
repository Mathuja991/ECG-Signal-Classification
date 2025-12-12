'use client';

import React from 'react';
import {
    Box,
    Typography,
    IconButton,
    Avatar,
    Stack,
    Menu,
    MenuItem,
    ListItemIcon,
    Breadcrumbs,
    Link,
    Badge,
} from '@mui/material';
import {
    Notifications as NotificationsIcon,
    Settings as SettingsIcon,
    Logout as LogoutIcon,
    Person as PersonIcon,
    NavigateNext as NavigateNextIcon,
} from '@mui/icons-material';
import { useAuth } from '@/contexts/AuthContext';
import { usePathname } from 'next/navigation';

interface HeaderProps {
    onMenuClick?: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);

    const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    const handleLogout = () => {
        handleClose();
        logout();
    };

    // Generate breadcrumbs/title based on path
    const getPageTitle = () => {
        if (pathname === '/dashboard') return 'Dashboard';
        if (pathname === '/patients') return 'Patient Information';
        if (pathname?.startsWith('/ecg/analyze')) return 'ECG Analysis';
        return 'Overview';
    };

    return (
        <Box
            component="header"
            sx={{
                py: 2,
                px: 3,
                bgcolor: 'background.paper',
                borderBottom: '1px solid',
                borderColor: 'divider',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                position: 'sticky',
                top: 0,
                zIndex: 1100,
            }}
        >
            {/* Left Section: Breadcrumbs/Title */}
            <Box>
                <Breadcrumbs
                    separator={<NavigateNextIcon fontSize="small" />}
                    aria-label="breadcrumb"
                    sx={{ mb: 0.5, '& .MuiBreadcrumbs-li': { fontSize: '0.85rem' } }}
                >
                    <Link underline="hover" color="inherit" href="/dashboard">
                        Home
                    </Link>
                    <Typography color="text.primary" fontWeight={500}>
                        {getPageTitle()}
                    </Typography>
                </Breadcrumbs>
                <Typography variant="h5" fontWeight={700} color="#1e293b">
                    {getPageTitle()}
                </Typography>
            </Box>

            {/* Right Section: Actions & Profile */}
            <Stack direction="row" spacing={2} alignItems="center">
                {/* Notifications */}
                <IconButton size="small">
                    <Badge badgeContent={3} color="error" variant="dot">
                        <NotificationsIcon color="action" />
                    </Badge>
                </IconButton>

                {/* Settings */}
                <IconButton size="small">
                    <SettingsIcon color="action" />
                </IconButton>

                {/* Profile Dropdown */}
                <Box>
                    <Stack
                        direction="row"
                        spacing={1.5}
                        alignItems="center"
                        onClick={handleMenu}
                        sx={{
                            cursor: 'pointer',
                            p: 0.5,
                            borderRadius: 2,
                            '&:hover': { bgcolor: 'action.hover' }
                        }}
                    >
                        <Avatar
                            sx={{
                                width: 40,
                                height: 40,
                                bgcolor: 'primary.main',
                                fontSize: '1rem',
                                fontWeight: 600
                            }}
                        >
                            {user?.full_name?.charAt(0).toUpperCase() || 'U'}
                        </Avatar>
                        <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                            <Typography variant="subtitle2" fontWeight={600} lineHeight={1.2}>
                                Hi, {user?.full_name?.split(' ')[0] || 'User'}
                            </Typography>
                            <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                                {user?.role || 'Guest'}
                            </Typography>
                        </Box>
                    </Stack>

                    <Menu
                        id="menu-appbar"
                        anchorEl={anchorEl}
                        anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                        }}
                        keepMounted
                        transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                        }}
                        open={Boolean(anchorEl)}
                        onClose={handleClose}
                        PaperProps={{
                            elevation: 2,
                            sx: { mt: 1, minWidth: 180, borderRadius: 2 }
                        }}
                    >
                        <MenuItem onClick={handleClose}>
                            <ListItemIcon>
                                <PersonIcon fontSize="small" />
                            </ListItemIcon>
                            Profile
                        </MenuItem>
                        <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                            <ListItemIcon>
                                <LogoutIcon fontSize="small" color="error" />
                            </ListItemIcon>
                            Logout
                        </MenuItem>
                    </Menu>
                </Box>
            </Stack>
        </Box>
    );
}
