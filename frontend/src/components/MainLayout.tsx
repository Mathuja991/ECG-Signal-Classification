'use client';

import React, { useState } from 'react';
import { Box, IconButton, useTheme, useMediaQuery, AppBar, Toolbar, Typography } from '@mui/material';
import { Menu as MenuIcon } from '@mui/icons-material';
import Sidebar from './Sidebar';
import Header from './Header';

const drawerWidth = 280;

interface MainLayoutProps {
    children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const theme = useTheme();
    const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));

    const handleDrawerToggle = () => {
        setMobileOpen(!mobileOpen);
    };

    return (
        <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
            <AppBar
                position="fixed"
                elevation={0}
                sx={{
                    width: { lg: `calc(100% - ${drawerWidth}px)` },
                    ml: { lg: `${drawerWidth}px` },
                    bgcolor: 'rgba(255, 255, 255, 0.8)',
                    backdropFilter: 'blur(8px)',
                    borderBottom: '1px solid rgba(0, 0, 0, 0.05)',
                    color: 'text.primary',
                    display: { lg: 'none' }, // Only show on mobile/tablet to toggle menu
                }}
            >
                <Toolbar>
                    <IconButton
                        color="inherit"
                        aria-label="open drawer"
                        edge="start"
                        onClick={handleDrawerToggle}
                        sx={{ mr: 2, display: { lg: 'none' } }}
                    >
                        <MenuIcon />
                    </IconButton>
                    <Typography variant="h6" noWrap component="div" fontWeight={600}>
                        ECG System
                    </Typography>
                </Toolbar>
            </AppBar>

            <Sidebar
                open={mobileOpen}
                onClose={handleDrawerToggle}
                variant={isDesktop ? 'permanent' : 'temporary'}
            />

            <Box
                component="main"
                sx={{
                    flexGrow: 1,
                    width: { lg: `calc(100% - ${drawerWidth}px)` },
                    minHeight: '100vh',
                    display: 'flex',
                    flexDirection: 'column',
                    bgcolor: '#f8fafc',
                }}
            >
                <Box sx={{ display: { xs: 'none', lg: 'block' } }}>
                    <Header />
                </Box>
                <Box sx={{ p: 3, flexGrow: 1, mt: { xs: 8, lg: 0 } }}>
                    {children}
                </Box>
            </Box>
        </Box>
    );
}
