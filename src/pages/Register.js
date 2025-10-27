import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Container, 
  Typography, 
  TextField, 
  Button, 
  Box, 
  Card, 
  CardContent,
  AppBar,
  Toolbar,
  Alert,
  Grid,
  MenuItem,
  FormControl,
  InputLabel,
  Select
} from '@mui/material';
import api from '../utils/api';

const Register = () => {
  console.log('Register component loaded'); // Debug log
  
  const [formData, setFormData] = useState({
    category: '',
    organizationPhone: '',
    organizationEmail: '',
    username: '',
    trainerName: '',
    password: '',
    confirmPassword: '',
    country: '',
    state: '',
    city: '',
    pinCode: '',
    address: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const categories = [
    'Ayurveda',
    'Yoga & Naturopathy', 
    'Unani',
    'Siddha',
    'Homeopathy'
  ];
  const companyTypes = [
    'Proprietorship',
    'Partnership',
    'Private Limited',
    'Public Limited',
    'LLP',
    'Society',
    'Trust',
    'Other'
  ];

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Form submitted:', formData); // Debug log
    setLoading(true);
    setError('');
    setSuccess('');

    // Validate passwords match
    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const response = await api.post('/api/registration/register', formData);

      console.log('Registration response:', response.data); // Debug log

      if (response.data.status === 'success') {
        setSuccess('Registration successful! Redirecting to login...');
        setTimeout(() => {
          navigate('/login');
        }, 2000);
      }
    } catch (err) {
      console.error('Registration error:', err); // Debug log
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {/* AYUSH Startup Portal */}
            <img
            src="/images/ayush_logo.png" 
            alt="AYUSH Logo" 
            style={{ height: 100, marginRight: 12 ,width:250}} 
          />
          </Typography>
          <Button color="inherit" component={Link} to="/">
            Home
          </Button>
          <Button color="inherit" component={Link} to="/login">
            Login
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
        <Card>
          <CardContent>
            <Typography variant="h4" component="h1" gutterBottom textAlign="center">
              Register Your AYUSH Startup
            </Typography>
            
            {error && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {error}
              </Alert>
            )}

            {success && (
              <Alert severity="success" sx={{ mb: 2 }}>
                {success}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit}>
              <Grid container spacing={2}>
                {/* Category */}
                <Grid item xs={12} >
                  <FormControl fullWidth required  sx={{ minWidth: 150}}>
                    <InputLabel>Category</InputLabel>
                    <Select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      label="Category"
                      sx={{ width: '100%' }}
                    >
                      {categories.map((category) => (
                        <MenuItem key={category} value={category}>
                          {category}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                {/* Company Type */}
                <Grid item xs={12} >
                  <FormControl fullWidth required  sx={{ minWidth: 160 }}>
                    <InputLabel>Company Type</InputLabel>
                    <Select
                      name="companyType"
                      value={formData.companyType || ''}
                      onChange={handleChange}
                      label="Company Type"
                      sx={{ width: '100%' }}
                    >
                      {companyTypes.map((type) => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>

                {/* Organization Phone */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Organization Phone"
                    name="organizationPhone"
                    value={formData.organizationPhone}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    inputProps={{ maxLength: 10 }}
                    helperText="10 digits only"
                  />
                </Grid>

                {/* Organization Email */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Organization Email"
                    name="organizationEmail"
                    type="email"
                    value={formData.organizationEmail}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* Username */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="3-20 characters"
                  />
                </Grid>

                {/* Trainer Name */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Trainer Name"
                    name="trainerName"
                    value={formData.trainerName}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* Password */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Password"
                    name="password"
                    type="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    helperText="Minimum 8 characters"
                  />
                </Grid>

                {/* Confirm Password */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Confirm Password"
                    name="confirmPassword"
                    type="password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* Country */}
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* State */}
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="State"
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* City */}
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    required
                    variant="outlined"
                  />
                </Grid>

                {/* Pin Code */}
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Pin Code"
                    name="pinCode"
                    value={formData.pinCode}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    inputProps={{ maxLength: 6 }}
                    helperText="6 digits only"
                  />
                </Grid>

                {/* Address */}
                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    required
                    variant="outlined"
                    multiline
                    rows={3}
                    helperText="Minimum 10 characters"
                  />
                </Grid>
              </Grid>
              
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                sx={{ mt: 3, mb: 2 }}
                disabled={loading}
              >
                {loading ? 'Registering...' : 'Register'}
              </Button>
            </Box>

            <Box textAlign="center" mt={2}>
              <Typography variant="body2">
                Already have an account?{' '}
                <Link to="/login" style={{ textDecoration: 'none' }}>
                  Login here
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
};

export default Register; 