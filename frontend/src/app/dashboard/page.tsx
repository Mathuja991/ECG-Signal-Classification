'use client';

import React, { useEffect, useState } from 'react';
import {
    Container,
    Grid,
    Card,
    CardContent,
    Typography,
    Box,
    CircularProgress,
    Paper,
    Chip,
} from '@mui/material';
import {
    People as PeopleIcon,
    MonitorHeart as ECGIcon,
    Assessment as AssessmentIcon,
    PendingActions as PendingIcon,
} from '@mui/icons-material';
import { Doughnut, Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { dashboardAPI } from '@/utils/api';
import { useSnackbar } from 'notistack';
import MainLayout from '@/components/MainLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { format } from 'date-fns';

ChartJS.register(ArcElement, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function DashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const { enqueueSnackbar } = useSnackbar();

    useEffect(() => {
        loadStats();
    }, []);

    const loadStats = async () => {
        try {
            const response = await dashboardAPI.getStats();
            setStats(response.data);
        } catch (error: any) {
            enqueueSnackbar('Failed to load dashboard statistics', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const getRiskColor = (riskLevel: string) => {
        const colors: Record<string, string> = {
            low: '#10b981',
            medium: '#f59e0b',
            high: '#ef4444',
            critical: '#dc2626',
        };
        return colors[riskLevel] || '#64748b';
    };

    const classDistributionData = stats
        ? {
            labels: Object.keys(stats.class_distribution),
            datasets: [
                {
                    data: Object.values(stats.class_distribution),
                    backgroundColor: [
                        '#10b981',
                        '#f59e0b',
                        '#ef4444',
                        '#3b82f6',
                        '#8b5cf6',
                    ],
                    borderWidth: 0,
                },
            ],
        }
        : null;

    return (
        <ProtectedRoute>
            <MainLayout>
                <Container maxWidth="xl" sx={{ py: 1 }}> {/* Reduced py because MainLayout has p=3 */}
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        Dashboard
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                        Overview of ECG analysis system
                    </Typography>

                    {loading ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                            <CircularProgress size={60} />
                        </Box>
                    ) : (
                        <>
                            {/* Stats Cards */}
                            <Grid container spacing={3} sx={{ mb: 4 }}>
                                <Grid item xs={12} sm={6} md={3}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                            color: 'white',
                                        }}
                                    >
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                <PeopleIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                                            </Box>
                                            <Typography variant="h3" fontWeight={700}>
                                                {stats?.total_patients || 0}
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                Total Patients
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                            color: 'white',
                                        }}
                                    >
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                <ECGIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                                            </Box>
                                            <Typography variant="h3" fontWeight={700}>
                                                {stats?.total_ecg_records || 0}
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                Total ECG Records
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                                            color: 'white',
                                        }}
                                    >
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                <AssessmentIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                                            </Box>
                                            <Typography variant="h3" fontWeight={700}>
                                                {stats?.total_analyses_today || 0}
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                Analyses Today
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} sm={6} md={3}>
                                    <Card
                                        elevation={0}
                                        sx={{
                                            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                                            color: 'white',
                                        }}
                                    >
                                        <CardContent>
                                            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                <PendingIcon sx={{ fontSize: 40, opacity: 0.9 }} />
                                            </Box>
                                            <Typography variant="h3" fontWeight={700}>
                                                {stats?.pending_analyses || 0}
                                            </Typography>
                                            <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                Pending Analyses
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>

                            <Grid container spacing={3}>
                                {/* Class Distribution Chart */}
                                <Grid item xs={12} md={6}>
                                    <Card elevation={1}>
                                        <CardContent>
                                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                                Classification Distribution
                                            </Typography>
                                            {classDistributionData && Object.keys(stats.class_distribution).length > 0 ? (
                                                <Box sx={{ height: 300, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                    <Doughnut
                                                        data={classDistributionData}
                                                        options={{
                                                            responsive: true,
                                                            maintainAspectRatio: false,
                                                            plugins: {
                                                                legend: {
                                                                    position: 'bottom',
                                                                },
                                                            },
                                                        }}
                                                    />
                                                </Box>
                                            ) : (
                                                <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 8 }}>
                                                    No classification data available yet
                                                </Typography>
                                            )}
                                        </CardContent>
                                    </Card>
                                </Grid>

                                {/* Recent Analyses */}
                                <Grid item xs={12} md={6}>
                                    <Card elevation={1}>
                                        <CardContent>
                                            <Typography variant="h6" fontWeight={600} gutterBottom>
                                                Recent Analyses
                                            </Typography>
                                            <Box sx={{ maxHeight: 350, overflowY: 'auto' }}>
                                                {stats?.recent_analyses && stats.recent_analyses.length > 0 ? (
                                                    stats.recent_analyses.map((analysis: any) => (
                                                        <Paper
                                                            key={analysis.ecg_record.id}
                                                            elevation={0}
                                                            sx={{
                                                                p: 2,
                                                                mb: 1,
                                                                bgcolor: '#f8fafc',
                                                                borderLeft: `4px solid ${analysis.prediction
                                                                    ? getRiskColor(analysis.prediction.risk_level)
                                                                    : '#cbd5e1'
                                                                    }`,
                                                            }}
                                                        >
                                                            <Box sx={{ display: 'flex', justifyContent: 'between', alignItems: 'start' }}>
                                                                <Box sx={{ flex: 1 }}>
                                                                    <Typography variant="subtitle2" fontWeight={600}>
                                                                        {analysis.patient.first_name} {analysis.patient.last_name}
                                                                    </Typography>
                                                                    <Typography variant="caption" color="text.secondary">
                                                                        {format(new Date(analysis.ecg_record.created_at), 'MMM dd, yyyy HH:mm')}
                                                                    </Typography>
                                                                </Box>
                                                                {analysis.prediction && (
                                                                    <Chip
                                                                        label={analysis.prediction.predicted_class}
                                                                        size="small"
                                                                        sx={{
                                                                            bgcolor: getRiskColor(analysis.prediction.risk_level),
                                                                            color: 'white',
                                                                            fontWeight: 600,
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>
                                                        </Paper>
                                                    ))
                                                ) : (
                                                    <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                                                        No recent analyses
                                                    </Typography>
                                                )}
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </>
                    )}
                </Container>
            </MainLayout>
        </ProtectedRoute>
    );
}
