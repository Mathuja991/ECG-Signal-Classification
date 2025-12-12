'use client';

import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
    Box,
    Drawer,
    List,
    ListItem,
    ListItemButton,
    ListItemIcon,
    ListItemText,
    Typography,
    IconButton,
} from '@mui/material';
import {
    Dashboard as DashboardIcon,
    People as PeopleIcon,
    MonitorHeart as ECGIcon,
    ChevronLeft as ChevronLeftIcon,
} from '@mui/icons-material';

const drawerWidth = 280;

interface SidebarProps {
    open: boolean;
    onClose: () => void;
    variant: 'permanent' | 'temporary';
}

export default function Sidebar({ open, onClose, variant }: SidebarProps) {
    const router = useRouter();
    const pathname = usePathname();

    const menuItems = [
        { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
        { text: 'Patients', icon: <PeopleIcon />, path: '/patients' },
        { text: 'ECG Analysis', icon: <ECGIcon />, path: '/ecg/analyze' },
    ];

    const drawerContent = (
        <Box
            sx={{
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
                bgcolor: '#032b2bff', // Professional Blue
                color: 'white',
            }}
        >
            {/* Logo Section */}
            <Box
                sx={{
                    p: 3,
                    display: 'flex',
                    alignItems: 'center',
                    mb: 2,
                    borderBottom: '1px solid rgba(255,255,255,0.1)'
                }}
            >
                <Box
                    sx={{
                        width: 32,
                        height: 32,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        borderRadius: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        mr: 1.5,
                    }}
                >
                    <ECGIcon fontSize="small" />
                </Box>
                <Typography variant="h6" fontWeight={700} sx={{ letterSpacing: 0.5 }}>
                    MedTech
                </Typography>
                {variant === 'temporary' && (
                    <IconButton onClick={onClose} sx={{ ml: 'auto', color: 'rgba(255,255,255,0.7)' }}>
                        <ChevronLeftIcon />
                    </IconButton>
                )}
            </Box>

            {/* Navigation Links */}
            <List sx={{ px: 2, flexGrow: 1, pt: 2 }}>
                {menuItems.map((item) => {
                    const isActive = pathname === item.path;
                    return (
                        <ListItem key={item.text} disablePadding sx={{ mb: 1 }}>
                            <ListItemButton
                                onClick={() => {
                                    router.push(item.path);
                                    if (variant === 'temporary') onClose();
                                }}
                                selected={isActive}
                                sx={{
                                    borderRadius: 1,
                                    py: 1.5,
                                    color: 'rgba(255, 255, 255, 0.8)',
                                    transition: 'all 0.2s',
                                    '&.Mui-selected': {
                                        bgcolor: 'rgba(255, 255, 255, 0.15)',
                                        color: 'white',
                                        borderLeft: '4px solid #00e676', // Bright Green Accent
                                        '& .MuiListItemIcon-root': {
                                            color: 'white',
                                        },
                                        '&:hover': {
                                            bgcolor: 'rgba(255, 255, 255, 0.2)',
                                        },
                                    },
                                    '&:hover': {
                                        bgcolor: 'rgba(255, 255, 255, 0.1)',
                                        color: 'white',
                                        '& .MuiListItemIcon-root': {
                                            color: 'white',
                                        },
                                    },
                                }}
                            >
                                <ListItemIcon
                                    sx={{
                                        minWidth: 40,
                                        color: isActive ? 'white' : 'rgba(255, 255, 255, 0.8)',
                                    }}
                                >
                                    {item.icon}
                                </ListItemIcon>
                                <ListItemText
                                    primary={item.text}
                                    primaryTypographyProps={{
                                        fontWeight: isActive ? 600 : 500,
                                        fontSize: '0.9rem',
                                    }}
                                />
                            </ListItemButton>
                        </ListItem>
                    );
                })}
            </List>

            {/* Footer */}
            <Box sx={{ p: 3, opacity: 0.6, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                <Typography variant="caption" display="block" align="center">
                    © 2025 MedTech System
                </Typography>
            </Box>
        </Box>
    );

    return (
        <Box component="nav" sx={{ width: { lg: drawerWidth }, flexShrink: { lg: 0 } }}>
            {/* Mobile Drawer */}
            <Drawer
                variant="temporary"
                open={open}
                onClose={onClose}
                ModalProps={{
                    keepMounted: true, // Better open performance on mobile.
                }}
                sx={{
                    display: { xs: 'block', lg: 'none' },
                    '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
                }}
            >
                {drawerContent}
            </Drawer>

            {/* Desktop Drawer */}
            <Drawer
                variant="permanent"
                sx={{
                    display: { xs: 'none', lg: 'block' },
                    '& .MuiDrawer-paper': {
                        boxSizing: 'border-box',
                        width: drawerWidth,
                        borderRight: 'none',
                    },
                }}
                open
            >
                {drawerContent}
            </Drawer>
        </Box>
    );
}
