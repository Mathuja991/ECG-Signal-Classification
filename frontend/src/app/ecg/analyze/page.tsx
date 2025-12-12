'use client';

import React, { useState } from 'react';
import {
    Container,
    Box,
    Typography,
    Card,
    CardContent,
    TextField,
    Button,
    Grid,
    Paper,
    Alert,
    CircularProgress,
    Chip,
    Divider,
} from '@mui/material';
import {
    CloudUpload as UploadIcon,
    MonitorHeart as ECGIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import MainLayout from '@/components/MainLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { ecgAPI, patientAPI } from '@/utils/api';
import dynamic from 'next/dynamic';

// Dynamically import Plotly to avoid SSR issues
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false });

export default function ECGAnalyzePage() {
    const [patientSearch, setPatientSearch] = useState('');
    const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const [file, setFile] = useState<File | null>(null);
    const [analyzing, setAnalyzing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const { enqueueSnackbar } = useSnackbar();

    // Graph state
    const [ecgData, setEcgData] = useState<any>(null);
    const [graphLoading, setGraphLoading] = useState(false);

    const handleSearchPatient = async () => {
        if (!patientSearch.trim()) {
            enqueueSnackbar('Please enter a patient ID', { variant: 'warning' });
            return;
        }

        try {
            const response = await patientAPI.getByHospitalId(patientSearch);
            setSelectedPatient(response.data);
            enqueueSnackbar('Patient found!', { variant: 'success' });
        } catch (error) {
            enqueueSnackbar('Patient not found', { variant: 'error' });
            setSelectedPatient(null);
        }
    };

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            if (!selectedFile.name.endsWith('.csv')) {
                enqueueSnackbar('Please select a CSV file', { variant: 'error' });
                return;
            }
            setFile(selectedFile);
            // Reset previous results
            setResult(null);
            setEcgData(null);
        }
    };

    const loadGraphData = async (recordId: number) => {
        setGraphLoading(true);
        try {
            // Wait a small delay to ensure backend has processed/saved the file if it was just uploaded
            await new Promise(resolve => setTimeout(resolve, 500));
            const response = await ecgAPI.getData(recordId);
            setEcgData(response.data);
        } catch (error: any) {
            console.error("Failed to load graph data", error);
            enqueueSnackbar('Failed to load ECG graph', { variant: 'warning' });
        } finally {
            setGraphLoading(false);
        }
    };

    const handleAnalyze = async () => {
        if (!selectedPatient) {
            enqueueSnackbar('Please select a patient first', { variant: 'warning' });
            return;
        }

        if (!file) {
            enqueueSnackbar('Please select an ECG file', { variant: 'warning' });
            return;
        }

        setAnalyzing(true);
        setResult(null);
        setEcgData(null);

        try {
            const response = await ecgAPI.uploadAndAnalyze(
                selectedPatient.id,
                file,
                new Date().toISOString()
            );
            setResult(response.data);
            enqueueSnackbar('ECG analysis completed!', { variant: 'success' });

            // Load graph data after successful analysis
            if (response.data?.ecg_record?.id) {
                loadGraphData(response.data.ecg_record.id);
            }

        } catch (error: any) {
            const errorMsg = error.response?.data?.detail || 'Analysis failed';
            enqueueSnackbar(errorMsg, { variant: 'error' });
        } finally {
            setAnalyzing(false);
        }
    };

    const getRiskColor = (riskLevel: string) => {
        const colors: Record<string, string> = {
            low: 'success',
            medium: 'warning',
            high: 'error',
            critical: 'error',
        };
        return colors[riskLevel] || 'default';
    };

    return (
        <ProtectedRoute allowedRoles={['admin', 'doctor', 'nurse', 'lab_tech']}>
            <MainLayout>
                <Container maxWidth="xl" sx={{ py: 4 }}>
                    <Typography variant="h4" fontWeight={700} gutterBottom>
                        <ECGIcon sx={{ fontSize: 40, mr: 1, verticalAlign: 'middle' }} />
                        ECG Analysis
                    </Typography>
                    <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
                        Upload and analyze ECG data using AI-powered CNN-LSTM model
                    </Typography>

                    <Grid container spacing={3}>
                        {/* Patient Selection */}
                        <Grid item xs={12} md={5}>
                            <Card elevation={1}>
                                <CardContent>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        1. Select Patient
                                    </Typography>
                                    <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                                        <TextField
                                            fullWidth
                                            label="Patient Hospital ID"
                                            value={patientSearch}
                                            onChange={(e) => setPatientSearch(e.target.value)}
                                            onKeyPress={(e) => e.key === 'Enter' && handleSearchPatient()}
                                            placeholder="Enter patient ID"
                                        />
                                        <Button
                                            variant="contained"
                                            onClick={handleSearchPatient}
                                            sx={{ minWidth: 100 }}
                                        >
                                            Search
                                        </Button>
                                    </Box>

                                    {selectedPatient && (
                                        <Paper elevation={0} sx={{ p: 2, bgcolor: '#f0fdf4', border: '1px solid #86efac' }}>
                                            <Typography variant="subtitle2" fontWeight={600} color="success.dark">
                                                ✓ Patient Selected
                                            </Typography>
                                            <Typography variant="body2" sx={{ mt: 1 }}>
                                                <strong>Name:</strong> {selectedPatient.first_name} {selectedPatient.last_name}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>ID:</strong> {selectedPatient.patient_id}
                                            </Typography>
                                            <Typography variant="body2">
                                                <strong>Gender:</strong> {selectedPatient.gender}
                                            </Typography>
                                        </Paper>
                                    )}

                                    <Divider sx={{ my: 3 }} />

                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        2. Upload ECG File
                                    </Typography>
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        fullWidth
                                        startIcon={<UploadIcon />}
                                        sx={{ py: 2, mb: 2 }}
                                    >
                                        {file ? file.name : 'Select CSV File'}
                                        <input
                                            type="file"
                                            hidden
                                            accept=".csv"
                                            onChange={handleFileChange}
                                        />
                                    </Button>

                                    {file && (
                                        <Alert severity="info" sx={{ mb: 2 }}>
                                            File size: {(file.size / 1024).toFixed(2)} KB
                                        </Alert>
                                    )}

                                    <Button
                                        variant="contained"
                                        fullWidth
                                        size="large"
                                        onClick={handleAnalyze}
                                        disabled={!selectedPatient || !file || analyzing}
                                        sx={{
                                            py: 1.5,
                                            fontSize: '1rem',
                                            fontWeight: 600,
                                            background: analyzing
                                                ? undefined
                                                : 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                                        }}
                                    >
                                        {analyzing ? (
                                            <>
                                                <CircularProgress size={20} sx={{ mr: 1 }} color="inherit" />
                                                Analyzing...
                                            </>
                                        ) : (
                                            'Analyze ECG'
                                        )}
                                    </Button>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Results */}
                        <Grid item xs={12} md={7}>
                            <Card elevation={1}>
                                <CardContent>
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        Analysis Results
                                    </Typography>

                                    {!result && !analyzing && (
                                        <Box
                                            sx={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                py: 8,
                                                color: 'text.secondary',
                                            }}
                                        >
                                            <ECGIcon sx={{ fontSize: 80, opacity: 0.3, mb: 2 }} />
                                            <Typography variant="body1">
                                                Upload an ECG file to see analysis results
                                            </Typography>
                                        </Box>
                                    )}

                                    {analyzing && (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
                                            <CircularProgress size={60} />
                                        </Box>
                                    )}

                                    {result && result.prediction && (
                                        <Box>
                                            <Paper
                                                elevation={0}
                                                sx={{
                                                    p: 3,
                                                    mb: 3,
                                                    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                                                    color: 'white',
                                                }}
                                            >
                                                <Typography variant="h5" fontWeight={700} gutterBottom>
                                                    {result.prediction.predicted_class}
                                                </Typography>
                                                <Typography variant="h3" fontWeight={700}>
                                                    {(result.prediction.confidence_score * 100).toFixed(1)}%
                                                </Typography>
                                                <Typography variant="body2" sx={{ opacity: 0.9 }}>
                                                    Confidence Score
                                                </Typography>
                                            </Paper>

                                            {/* ECG Graph Visualization */}
                                            <Box sx={{ mb: 3, width: '100%', minHeight: '300px' }}>
                                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                                    ECG Signal Visualization
                                                </Typography>

                                                {graphLoading ? (
                                                    <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                                                        <CircularProgress size={30} />
                                                    </Box>
                                                ) : ecgData ? (
                                                    <Box sx={{ width: '100%', height: '350px', border: '1px solid #e2e8f0', borderRadius: 2, overflow: 'hidden' }}>
                                                        <Plot
                                                            data={[
                                                                {
                                                                    y: ecgData.data,
                                                                    type: 'scatter',
                                                                    mode: 'lines',
                                                                    marker: { color: '#ef4444' },
                                                                    line: { width: 1.5 },
                                                                    name: 'ECG Signal'
                                                                },
                                                            ]}
                                                            layout={{
                                                                autosize: true,
                                                                margin: { t: 20, r: 20, b: 40, l: 40 },
                                                                showlegend: false,
                                                                xaxis: {
                                                                    title: 'Time (samples)',
                                                                    showgrid: true,
                                                                    zeroline: false,
                                                                },
                                                                yaxis: {
                                                                    title: 'Amplitude',
                                                                    showgrid: true,
                                                                    zeroline: false,
                                                                },
                                                            }}
                                                            useResizeHandler={true}
                                                            style={{ width: '100%', height: '100%' }}
                                                        />
                                                    </Box>
                                                ) : (
                                                    <Alert severity="info">Graph data not available</Alert>
                                                )}
                                            </Box>

                                            <Box sx={{ mb: 3 }}>
                                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                                    Risk Level
                                                </Typography>
                                                <Chip
                                                    label={result.prediction.risk_level.toUpperCase()}
                                                    color={getRiskColor(result.prediction.risk_level) as any}
                                                    sx={{ fontWeight: 600, fontSize: '0.9rem', px: 2 }}
                                                />
                                            </Box>

                                            <Box sx={{ mb: 3 }}>
                                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                                    Recommendations
                                                </Typography>
                                                <Alert severity={getRiskColor(result.prediction.risk_level) as any}>
                                                    {result.prediction.recommendations}
                                                </Alert>
                                            </Box>

                                            <Box>
                                                <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                                                    All Class Probabilities
                                                </Typography>
                                                {Object.entries(result.prediction.all_probabilities).map(
                                                    ([className, probability]: [string, any]) => (
                                                        <Box key={className} sx={{ mb: 1 }}>
                                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                                                                <Typography variant="body2">{className}</Typography>
                                                                <Typography variant="body2" fontWeight={600}>
                                                                    {(probability * 100).toFixed(1)}%
                                                                </Typography>
                                                            </Box>
                                                            <Box
                                                                sx={{
                                                                    height: 8,
                                                                    bgcolor: '#e2e8f0',
                                                                    borderRadius: 1,
                                                                    overflow: 'hidden',
                                                                }}
                                                            >
                                                                <Box
                                                                    sx={{
                                                                        height: '100%',
                                                                        width: `${probability * 100}%`,
                                                                        bgcolor: '#2563eb',
                                                                        transition: 'width 0.5s ease',
                                                                    }}
                                                                />
                                                            </Box>
                                                        </Box>
                                                    )
                                                )}
                                            </Box>

                                            <Divider sx={{ my: 2 }} />

                                            <Typography variant="caption" color="text.secondary">
                                                Inference time: {result.prediction.inference_time_ms?.toFixed(2)} ms
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                            </Card>
                        </Grid>
                    </Grid>
                </Container>
            </MainLayout>
        </ProtectedRoute>
    );
}
