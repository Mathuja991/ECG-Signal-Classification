'use client';

import React, { useEffect, useState } from 'react';
import {
    Container,
    Box,
    Typography,
    Card,
    CardContent,
    Button,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    IconButton,
    Chip,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Grid,
    CircularProgress,
} from '@mui/material';
import {
    Add as AddIcon,
    Visibility as ViewIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
    Search as SearchIcon,
} from '@mui/icons-material';
import { useSnackbar } from 'notistack';
import { format } from 'date-fns';
import MainLayout from '@/components/MainLayout';
import ProtectedRoute from '@/components/ProtectedRoute';
import { patientAPI } from '@/utils/api';

export default function PatientsPage() {
    const [patients, setPatients] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [openDialog, setOpenDialog] = useState(false);
    const [formData, setFormData] = useState<any>({
        patient_id: '',
        first_name: '',
        last_name: '',
        date_of_birth: '',
        gender: '',
        phone: '',
        email: '',
        address: '',
    });
    const { enqueueSnackbar } = useSnackbar();

    const [editingId, setEditingId] = useState<number | null>(null);

    useEffect(() => {
        loadPatients();
    }, []);

    const loadPatients = async (searchQuery?: string) => {
        try {
            const params = searchQuery ? { search: searchQuery } : {};
            const response = await patientAPI.list(params);
            setPatients(response.data);
        } catch (error) {
            enqueueSnackbar('Failed to load patients', { variant: 'error' });
        } finally {
            setLoading(false);
        }
    };

    const handleSearch = () => {
        setLoading(true);
        loadPatients(search);
    };

    const handleOpenDialog = () => {
        setFormData({
            patient_id: '',
            first_name: '',
            last_name: '',
            date_of_birth: '',
            gender: '',
            phone: '',
            email: '',
            address: '',
        });
        setEditingId(null);
        setOpenDialog(true);
    };

    const handleEdit = (patient: any) => {
        setFormData({
            patient_id: patient.patient_id,
            first_name: patient.first_name,
            last_name: patient.last_name,
            date_of_birth: patient.date_of_birth.split('T')[0], // Format for date input
            gender: patient.gender,
            phone: patient.phone || '',
            email: patient.email || '',
            address: patient.address || '',
        });
        setEditingId(patient.id);
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingId(null);
    };

    const handleSubmit = async () => {
        try {
            if (editingId) {
                await patientAPI.update(editingId, formData);
                enqueueSnackbar('Patient updated successfully!', { variant: 'success' });
            } else {
                await patientAPI.create(formData);
                enqueueSnackbar('Patient created successfully!', { variant: 'success' });
            }
            handleCloseDialog();
            loadPatients();
        } catch (error: any) {
            const errorMsg = error.response?.data?.detail || `Failed to ${editingId ? 'update' : 'create'} patient`;
            enqueueSnackbar(errorMsg, { variant: 'error' });
        }
    };

    const handleDelete = async (id: number) => {
        if (confirm('Are you sure you want to delete this patient?')) {
            try {
                await patientAPI.delete(id);
                enqueueSnackbar('Patient deleted successfully', { variant: 'success' });
                loadPatients();
            } catch (error: any) {
                const errorMsg = error.response?.data?.detail || 'Failed to delete patient';
                enqueueSnackbar(errorMsg, { variant: 'error' });
            }
        }
    };

    return (
        <ProtectedRoute>
            <MainLayout>
                <Container maxWidth="xl" sx={{ py: 1 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                        <Box>
                            <Typography variant="h4" fontWeight={700} gutterBottom>
                                Patients
                            </Typography>
                            <Typography variant="body1" color="text.secondary">
                                Manage patient records
                            </Typography>
                        </Box>
                        <Button
                            variant="contained"
                            startIcon={<AddIcon />}
                            onClick={handleOpenDialog}
                            sx={{
                                background: 'linear-gradient(135deg, #2563eb 0%, #1e40af 100%)',
                                px: 3,
                                py: 1.5,
                            }}
                        >
                            New Patient
                        </Button>
                    </Box>

                    <Card elevation={1} sx={{ mb: 3 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', gap: 1 }}>
                                <TextField
                                    fullWidth
                                    placeholder="Search by name, ID, or email..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                />
                                <Button
                                    variant="contained"
                                    onClick={handleSearch}
                                    startIcon={<SearchIcon />}
                                    sx={{ minWidth: 120 }}
                                >
                                    Search
                                </Button>
                            </Box>
                        </CardContent>
                    </Card>

                    <Card elevation={1}>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow sx={{ bgcolor: '#f8fafc' }}>
                                        <TableCell><strong>Patient ID</strong></TableCell>
                                        <TableCell><strong>Name</strong></TableCell>
                                        <TableCell><strong>Date of Birth</strong></TableCell>
                                        <TableCell><strong>Gender</strong></TableCell>
                                        <TableCell><strong>Contact</strong></TableCell>
                                        <TableCell align="right"><strong>Actions</strong></TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {loading ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                                <CircularProgress />
                                            </TableCell>
                                        </TableRow>
                                    ) : patients.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={6} align="center" sx={{ py: 8 }}>
                                                <Typography color="text.secondary">
                                                    No patients found
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        patients.map((patient) => (
                                            <TableRow key={patient.id} hover>
                                                <TableCell>
                                                    <Chip label={patient.patient_id} size="small" color="primary" />
                                                </TableCell>
                                                <TableCell>
                                                    {patient.first_name} {patient.last_name}
                                                </TableCell>
                                                <TableCell>
                                                    {format(new Date(patient.date_of_birth), 'MMM dd, yyyy')}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={patient.gender}
                                                        size="small"
                                                        color={patient.gender === 'Male' ? 'info' : 'secondary'}
                                                    />
                                                </TableCell>
                                                <TableCell>{patient.phone || patient.email || '-'}</TableCell>
                                                <TableCell align="right">
                                                    <IconButton size="small" color="primary">
                                                        <ViewIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        color="default"
                                                        onClick={() => handleEdit(patient)}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                    <IconButton
                                                        size="small"
                                                        color="error"
                                                        onClick={() => handleDelete(patient.id)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Card>

                    {/* Create/Edit Patient Dialog */}
                    <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                        <DialogTitle>
                            <Typography variant="h6" fontWeight={600}>
                                {editingId ? 'Edit Patient' : 'New Patient'}
                            </Typography>
                        </DialogTitle>
                        <DialogContent>
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Patient ID"
                                        value={formData.patient_id}
                                        onChange={(e) => setFormData({ ...formData, patient_id: e.target.value })}
                                        required
                                        disabled={!!editingId} // User should not be able to change ID generally
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="First Name"
                                        value={formData.first_name}
                                        onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Last Name"
                                        value={formData.last_name}
                                        onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Date of Birth"
                                        type="date"
                                        value={formData.date_of_birth}
                                        onChange={(e) => setFormData({ ...formData, date_of_birth: e.target.value })}
                                        InputLabelProps={{ shrink: true }}
                                        required
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Gender"
                                        select
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                        SelectProps={{ native: true }}
                                        required
                                    >
                                        <option value="">Select Gender</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        <option value="Other">Other</option>
                                    </TextField>
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Phone"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Email"
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Address"
                                        multiline
                                        rows={2}
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    />
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions sx={{ px: 3, pb: 3 }}>
                            <Button onClick={handleCloseDialog}>Cancel</Button>
                            <Button variant="contained" onClick={handleSubmit}>
                                {editingId ? 'Update Patient' : 'Create Patient'}
                            </Button>
                        </DialogActions>
                    </Dialog>
                </Container>
            </MainLayout>
        </ProtectedRoute>
    );
}
