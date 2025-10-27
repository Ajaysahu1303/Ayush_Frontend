import React, { useEffect, useState } from 'react';
import {
  Container, Typography, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Paper, CircularProgress, Alert, Button, Select, MenuItem, Dialog, DialogTitle, DialogContent
} from '@mui/material';
import { Stepper, Step, StepLabel } from '@mui/material';
import api from '../utils/api';

const statusOptions = ["DRAFT", "IN_REVIEW", "REJECTED", "APPROVED", "SUBMITTED"];

const AdminDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const [statusUpdate, setStatusUpdate] = useState('');
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [statusHistory, setStatusHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => {
    const fetchApplications = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/admin/applications');
        if (res.data.status === 'success') {
          setApplications(res.data.applications);
        } else {
          setError(res.data.message || 'Failed to load applications');
        }
      } catch (err) {
        console.error('Admin dashboard error:', err);
        if (err.response?.status === 401) {
          setError('Please login as admin to access this page');
        } else {
          setError(err.response?.data?.message || 'Failed to load applications');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  const handleOpenDetails = async (app) => {
    setSelectedApp(app);
    setStatusUpdate(app.status);
    setDetailsOpen(true);
    setStatusError('');
    setHistoryLoading(true);
    try {
      const res = await api.get(`/api/admin/application/${app.id}/status-history`);
      setStatusHistory(res.data);
    } catch (err) {
      console.error('Failed to fetch status history:', err);
      setStatusHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  };

  const handleCloseDetails = () => {
    setDetailsOpen(false);
    setSelectedApp(null);
    setStatusError('');
    setStatusHistory([]);
  };

  const handleStatusChange = (e) => {
    setStatusUpdate(e.target.value);
  };

  const handleUpdateStatus = async () => {
    setStatusLoading(true);
    setStatusError('');
    try {
      await api.post('/api/admin/application/update-status', {
        applicationId: selectedApp.id,
        status: statusUpdate
      });
      setApplications(applications.map(app =>
        app.id === selectedApp.id ? { ...app, status: statusUpdate } : app
      ));
      handleCloseDetails();
    } catch (err) {
      console.error('Status update error:', err);
      setStatusError(err.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusLoading(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString();
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>All Applications</Typography>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Full Name</TableCell>
              <TableCell>Company Name</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Submitted At</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {applications.map((app) => (
              <TableRow key={app.id}>
                <TableCell>{app.id}</TableCell>
                <TableCell>{app.fullName}</TableCell>
                <TableCell>{app.companyName}</TableCell>
                <TableCell>{app.status}</TableCell>
                <TableCell>{app.submittedAt || 'N/A'}</TableCell>
                <TableCell>
                  <Button onClick={() => handleOpenDetails(app)}>View Details</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
      {/* Details Dialog */}
      <Dialog open={detailsOpen} onClose={handleCloseDetails} maxWidth="md" fullWidth>
        <DialogTitle>Application Details</DialogTitle>
        <DialogContent>
          {selectedApp && (
            <>
              <Typography><b>Full Name:</b> {selectedApp.fullName}</Typography>
              <Typography><b>Date of Birth:</b> {selectedApp.dateOfBirth}</Typography>
              <Typography><b>Gender:</b> {selectedApp.gender}</Typography>
              <Typography><b>Nationality:</b> {selectedApp.nationality}</Typography>
              <Typography><b>PAN Number:</b> {selectedApp.panNumber}</Typography>
              <Typography><b>Aadhaar Number:</b> {selectedApp.aadhaarNumber}</Typography>
              <Typography><b>Company Name:</b> {selectedApp.companyName}</Typography>
              <Typography><b>Company Type:</b> {selectedApp.companyType}</Typography>
              <Typography><b>Business Category:</b> {selectedApp.businessCategory}</Typography>
              <Typography><b>GST Number:</b> {selectedApp.gstNumber}</Typography>
              <Typography><b>Business Email:</b> {selectedApp.businessEmail}</Typography>
              <Typography><b>Business Phone:</b> {selectedApp.businessPhone}</Typography>
              <Typography><b>Business Address:</b> {selectedApp.businessAddress}</Typography>
              <Typography><b>Company Description:</b> {selectedApp.companyDescription}</Typography>
              <Typography><b>Investment Amount:</b> {selectedApp.investmentAmount}</Typography>
              <Typography><b>Annual Turnover:</b> {selectedApp.annualTurnover}</Typography>
              <Typography><b>Status:</b> {selectedApp.status}</Typography>
              <Typography sx={{ mt: 2 }}><b>Status Timeline:</b></Typography>
              {historyLoading ? (
                <CircularProgress size={20} />
              ) : statusHistory.length > 0 ? (
                <Stepper alternativeLabel activeStep={statusHistory.length - 1} sx={{ mb: 2 }}>
                  {statusHistory.map((item, idx) => (
                    <Step key={idx} completed={idx < statusHistory.length - 1}>
                      <StepLabel>
                        {item.status}
                        <br />
                        <span style={{ fontSize: 12, color: '#888' }}>{formatDate(item.updatedAt)}</span>
                      </StepLabel>
                    </Step>
                  ))}
                </Stepper>
              ) : (
                <Typography>No status history found.</Typography>
              )}
              <Typography sx={{ mt: 2 }}><b>Change Status:</b></Typography>
              <Select value={statusUpdate} onChange={handleStatusChange} sx={{ minWidth: 200 }}>
                {statusOptions.map(opt => (
                  <MenuItem key={opt} value={opt}>{opt}</MenuItem>
                ))}
              </Select>
              <Button onClick={handleUpdateStatus} sx={{ ml: 2 }} disabled={statusLoading}>
                {statusLoading ? 'Updating...' : 'Update Status'}
              </Button>
              {statusError && <Alert severity="error" sx={{ mt: 2 }}>{statusError}</Alert>}
            </>
          )}
        </DialogContent>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard; 