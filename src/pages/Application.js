import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Button,
  AppBar,
  Toolbar,
  CircularProgress,
  Alert,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  TextField,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import api from '../utils/api';

const Application = () => {
  const [formData, setFormData] = useState({});
  const [selectedPanFile, setSelectedPanFile] = useState(null);
  const [selectedAadhaarFile, setSelectedAadhaarFile] = useState(null);
  const [uploading, setUploading] = useState({ panCard: false, aadhaarCard: false });
  const [dropdowns, setDropdowns] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [status, setStatus] = useState('');
  const [statusHistory, setStatusHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  const DROPDOWN_MENU_PROPS = {
    PaperProps: {
      style: {
        maxHeight: 250,
        minWidth: 220,
      },
    },
  };

  useEffect(() => {
    // Fetch user info first
    const fetchUser = async () => {
      try {
        const res = await api.get('/api/dashboard/data');
        if (res.data.status === 'success') {
          setUser(res.data.user);
        }
      } catch (err) {
        // handle error if needed
      }
    };
    fetchUser();
  }, []);

  useEffect(() => {
    const fetchFormData = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/application/form-data');
        if (res.data.status === 'success') {
          setDropdowns({
            genderOptions: res.data.genderOptions,
            nationalityOptions: res.data.nationalityOptions,
            companyTypeOptions: res.data.companyTypeOptions,
            businessCategoryOptions: res.data.businessCategoryOptions
          });
          if (res.data.hasExistingApplication && res.data.application) {
            setFormData(res.data.application);
            setStatus(res.data.application.status);
            // Fetch status history if application exists and user is admin
            if (user && user.role === 'ADMIN') {
              setHistoryLoading(true);
              try {
                const histRes = await api.get(`/api/admin/application/${res.data.application.id}/status-history`);
                setStatusHistory(histRes.data);
              } catch (e) {
                console.error('Failed to fetch status history:', e);
                setStatusHistory([]);
              } finally {
                setHistoryLoading(false);
              }
            } else {
              setStatusHistory([]);
            }
          } else {
            setFormData({});
            setStatus('DRAFT');
            setStatusHistory([]);
          }
        } else {
          setError(res.data.message || 'Failed to load application form');
        }
      } catch (err) {
        console.error('Application form fetch error:', err);
        if (err.response?.status === 401) {
          setError('Please login to access the application form');
          navigate('/login');
        } else {
          setError(err.response?.data?.message || 'Failed to load application form');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchFormData();
  }, [navigate, user]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/api/application/save', formData);
      if (res.data.status === 'success') {
        setSuccess('Application saved as draft!');
        setStatus('DRAFT');
        if (res.data.application) {
          setFormData(res.data.application); // <-- update formData with ID and status
        }
      } else {
        setError(res.data.errors || res.data.message || 'Failed to save application');
      }
    } catch (err) {
      console.error('Save application error:', err);
      setError(err.response?.data?.errors || err.response?.data?.message || 'Failed to save application');
    } finally {
      setSaving(false);
    }
  };

  const uploadDocument = async ({ file, documentType }) => {
    if (!file) return;
    if (!formData.id) {
      setError('Please save the application first to get an ID, then upload documents.');
      return;
    }
    setError('');
    setSuccess('');
    setUploading((u) => ({ ...u, [documentType]: true }));
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('documentType', documentType);
      fd.append('applicationId', formData.id);
      const res = await api.post('/api/application/upload-document', fd, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.status === 'success') {
        const filename = res.data.filename;
        const next = { ...formData };
        if (documentType === 'panCard') next.panCardPath = filename;
        if (documentType === 'aadhaarCard') next.aadhaarCardPath = filename;
        setFormData(next);
        setSuccess('Document uploaded successfully');
      } else {
        setError(res.data.message || 'Failed to upload document');
      }
    } catch (err) {
      console.error('Upload document error:', err);
      setError(err.response?.data?.message || 'Failed to upload document');
    } finally {
      setUploading((u) => ({ ...u, [documentType]: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');
    try {
      const res = await api.post('/api/application/submit', { applicationId: formData.id });
      if (res.data.status === 'success') {
        setSuccess('Application submitted successfully!');
        setStatus('SUBMITTED');
        if (res.data.application) {
          setFormData(res.data.application); // update with latest data
        }
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        setError(res.data.errors || res.data.message || 'Failed to submit application');
      }
    } catch (err) {
      console.error('Submit application error:', err);
      setError(err.response?.data?.errors || err.response?.data?.message || 'Failed to submit application');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString();
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Alert severity="error">
          {/* If error is a string */}
          {typeof error === 'string' && error}

          {/* If error is an array */}
          {Array.isArray(error) && (
            <ul style={{ margin: 0, paddingLeft: 20 }}>
              {error.map((err, idx) => {
                let msg = '';
                if (typeof err === 'string') msg = err;
                else if (err.defaultMessage) msg = err.defaultMessage;
                else if (err.message) msg = err.message;
                else msg = JSON.stringify(err);
                return <li key={idx}>{msg}</li>;
              })}
            </ul>
          )}

          {/* If error is an object (not array) */}
          {typeof error === 'object' && !Array.isArray(error) && error !== null && (
            <span>
              {error.defaultMessage || error.message || JSON.stringify(error)}
            </span>
          )}
        </Alert>
        <Box mt={2} textAlign="center">
          <Button variant="contained" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </Box>
      </Container>
    );
  }

  // In the main return, before the form, show the status timeline if application exists and is not DRAFT
  if (!loading && status !== 'DRAFT' && formData.id) {
    return (
      <Container maxWidth="md" sx={{ mt: 4 }}>
        {historyLoading ? (
          <Box display="flex" justifyContent="center" alignItems="center" mb={2}>
            <CircularProgress size={20} />
          </Box>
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
        ) : null}
        {/* Existing form and status message below */}
        <Alert severity="info">Your application status: {status}</Alert>
        <Box mt={2} textAlign="center">
          <Button variant="contained" onClick={() => navigate('/dashboard')}>Go to Dashboard</Button>
        </Box>
      </Container>
    );
  }

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AYUSH Startup Portal - Application Form
          </Typography>
          <Button color="inherit" component={Link} to="/dashboard">
            Dashboard
          </Button>
          <Button color="inherit" component={Link} to="/profile">
            Profile
          </Button>
          <Button color="inherit" component={Link} to="/chatbot">
            Chatbot
          </Button>
          <Button color="inherit" component={Link} to="/login">
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom textAlign="center">
              AYUSH Startup Application Form
            </Typography>
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {typeof error === 'string' ? error : null}
                {Array.isArray(error) && (
                  <ul style={{ margin: 0, paddingLeft: 20 }}>
                    {error.map((err, idx) => {
                      let msg = '';
                      if (typeof err === 'string') msg = err;
                      else if (err.defaultMessage) msg = err.defaultMessage;
                      else if (err.message) msg = err.message;
                      else msg = JSON.stringify(err);
                      return <li key={idx}>{msg}</li>;
                    })}
                  </ul>
                )}
              </Alert>
            )}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}
            {status && (
              <Alert severity={status === 'DRAFT' ? 'info' : 'success'} sx={{ mb: 2 }}>
                Application Status: {status}
              </Alert>
            )}
            <Box component="form" onSubmit={handleSave}>
              <Grid container spacing={2}>
                {/* Full Name */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Full Name (as per official documents)"
                    name="fullName"
                    value={formData.fullName || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter your complete name as per your ID documents."
                  />
                </Grid>
                {/* Date of Birth */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Date of Birth"
                    name="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    InputLabelProps={{ shrink: true }}
                    helperText="Format: YYYY-MM-DD"
                  />
                </Grid>
                {/* Gender */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required sx={{ minWidth: 220 }}>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      name="gender"
                      value={formData.gender || ''}
                      onChange={handleChange}
                      label="Gender"
                      MenuProps={DROPDOWN_MENU_PROPS}
                    >
                      {dropdowns.genderOptions?.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {/* Nationality */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required sx={{ minWidth: 220 }}>
                    <InputLabel>Nationality</InputLabel>
                    <Select
                      name="nationality"
                      value={formData.nationality || ''}
                      onChange={handleChange}
                      label="Nationality"
                      MenuProps={DROPDOWN_MENU_PROPS}
                    >
                      {dropdowns.nationalityOptions?.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {/* PAN Number */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="PAN Number"
                    name="panNumber"
                    value={formData.panNumber || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="10 characters: e.g., ABCDE1234F"
                    inputProps={{ pattern: '^[A-Z]{5}[0-9]{4}[A-Z]{1}$', maxLength: 10 }}
                    autoComplete="off"
                  />
                </Grid>
                {/* GST Number */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="GST Number"
                    name="gstNumber"
                    value={formData.gstNumber || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="15 characters: e.g., 22AAAAA0000A1Z5"
                    inputProps={{ pattern: '^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$', maxLength: 15 }}
                    autoComplete="off"
                  />
                </Grid>
                {/* Business Email */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Business Email"
                    name="businessEmail"
                    type="email"
                    value={formData.businessEmail || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter your business email address."
                  />
                </Grid>
                {/* Business Phone */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Business Phone"
                    name="businessPhone"
                    type="tel"
                    value={formData.businessPhone || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter your business phone number."
                  />
                </Grid>
                {/* Business Address */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Business Address"
                    name="businessAddress"
                    value={formData.businessAddress || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    multiline
                    minRows={2}
                    helperText="Enter your business address."
                  />
                </Grid>
                {/* Company Description */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Company Description"
                    name="companyDescription"
                    value={formData.companyDescription || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    multiline
                    minRows={2}
                    helperText="At least 50 characters."
                    inputProps={{ minLength: 50 }}
                  />
                </Grid>
                {/* Investment Amount */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Investment Amount (INR)"
                    name="investmentAmount"
                    type="number"
                    value={formData.investmentAmount || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter the investment amount in INR."
                  />
                </Grid>
                {/* Annual Turnover */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Annual Turnover (INR)"
                    name="annualTurnover"
                    type="number"
                    value={formData.annualTurnover || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter your company's annual turnover in INR."
                  />
                </Grid>
                {/* Aadhaar Number */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Aadhaar Number"
                    name="aadhaarNumber"
                    value={formData.aadhaarNumber || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="12-digit Aadhaar number"
                    autoComplete="off"
                  />
                </Grid>
                {/* Company Name */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Company Name / Organization Name"
                    name="companyName"
                    value={formData.companyName || ''}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Enter the registered name of your company or organization."
                  />
                </Grid>
                {/* Company Type */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required sx={{ minWidth: 220 }}>
                    <InputLabel>Company Type</InputLabel>
                    <Select
                      name="companyType"
                      value={formData.companyType || ''}
                      onChange={handleChange}
                      label="Company Type"
                      MenuProps={DROPDOWN_MENU_PROPS}
                    >
                      {dropdowns.companyTypeOptions?.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {/* Business Category */}
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth required sx={{ minWidth: 220 }}>
                    <InputLabel>Business Category</InputLabel>
                    <Select
                      name="businessCategory"
                      value={formData.businessCategory || ''}
                      onChange={handleChange}
                      label="Business Category"
                      MenuProps={DROPDOWN_MENU_PROPS}
                    >
                      {dropdowns.businessCategoryOptions?.map((option) => (
                        <MenuItem key={option} value={option}>{option}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {/* Document Uploads */}
                <Grid item xs={12}>
                  <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>Document Uploads</Typography>
                </Grid>
                {/* PAN Card Upload */}
                <Grid item xs={12} md={6}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Button component="label" variant="outlined">
                      Choose PAN (PDF/JPG/PNG)
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        hidden
                        onChange={(e) => setSelectedPanFile(e.target.files?.[0] || null)}
                      />
                    </Button>
                    <Button
                      variant="contained"
                      disabled={!selectedPanFile || uploading.panCard}
                      onClick={() => uploadDocument({ file: selectedPanFile, documentType: 'panCard' })}
                    >
                      {uploading.panCard ? 'Uploading…' : 'Upload'}
                    </Button>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {selectedPanFile ? selectedPanFile.name : 'No file selected'}
                  </Typography>
                  {formData.panCardPath && (
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      Uploaded: <a href={`/api/application/download-document/${formData.panCardPath}`} target="_blank" rel="noreferrer">{formData.panCardPath}</a>
                    </Typography>
                  )}
                </Grid>
                {/* Aadhaar Card Upload */}
                <Grid item xs={12} md={6}>
                  <Box display="flex" alignItems="center" gap={1}>
                    <Button component="label" variant="outlined">
                      Choose Aadhaar (PDF/JPG/PNG)
                      <input
                        type="file"
                        accept=".pdf,image/*"
                        hidden
                        onChange={(e) => setSelectedAadhaarFile(e.target.files?.[0] || null)}
                      />
                    </Button>
                    <Button
                      variant="contained"
                      disabled={!selectedAadhaarFile || uploading.aadhaarCard}
                      onClick={() => uploadDocument({ file: selectedAadhaarFile, documentType: 'aadhaarCard' })}
                    >
                      {uploading.aadhaarCard ? 'Uploading…' : 'Upload'}
                    </Button>
                  </Box>
                  <Typography variant="body2" sx={{ mt: 1 }}>
                    {selectedAadhaarFile ? selectedAadhaarFile.name : 'No file selected'}
                  </Typography>
                  {formData.aadhaarCardPath && (
                    <Typography variant="body2" sx={{ mt: 0.5 }}>
                      Uploaded: <a href={`/api/application/download-document/${formData.aadhaarCardPath}`} target="_blank" rel="noreferrer">{formData.aadhaarCardPath}</a>
                    </Typography>
                  )}
                </Grid>
              </Grid>
              <Box mt={3} display="flex" gap={2}>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save as Draft'}
                </Button>
                <Button
                  variant="outlined"
                  color="success"
                  disabled={
                    submitting ||
                    !formData.id ||
                    !formData.panCardPath ||
                    !formData.aadhaarCardPath
                  }
                  onClick={handleSubmit}
                >
                  {submitting ? 'Submitting...' : 'Submit Application'}
                </Button>
                <Button
                  variant="text"
                  color="secondary"
                  component={Link}
                  to="/dashboard"
                >
                  Cancel
                </Button>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
};

export default Application; 