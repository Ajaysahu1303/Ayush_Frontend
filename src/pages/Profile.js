import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  Avatar,
  AppBar,
  Toolbar,
  Button,
  CircularProgress,
  Alert,
  Divider
} from '@mui/material';
import api from '../utils/api';
import PersonIcon from '@mui/icons-material/Person';

const Profile = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/dashboard/data');
        if (res.data.status === 'success') {
          setUser(res.data.user);
        } else {
          setError(res.data.message || 'Failed to load profile');
        }
      } catch (err) {
        console.error('Profile fetch error:', err);
        if (err.response?.status === 401) {
          setError('Please login to access your profile');
          navigate('/login');
        } else {
          setError(err.response?.data?.message || 'Failed to load profile');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, [navigate]);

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
        <Alert severity="error">{error}</Alert>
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
            AYUSH Startup Portal - Profile
          </Typography>
          <Button color="inherit" component={Link} to="/dashboard">
            Dashboard
          </Button>
          <Button color="inherit" component={Link} to="/application">
            Application
          </Button>
          <Button color="inherit" component={Link} to="/chatbot">
            Chatbot
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ mt: 4 }}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={2}>
              <Avatar sx={{ width: 80, height: 80, mr: 2 }}>
                {user?.fullName?.[0] || user?.username?.[0] || <PersonIcon fontSize="large" />}
              </Avatar>
              <Box>
                <Typography variant="h5">{user?.fullName || user?.username}</Typography>
                <Typography variant="body2" color="textSecondary">{user?.email}</Typography>
              </Box>
            </Box>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body1"><b>Username:</b> {user?.username}</Typography>
            <Typography variant="body1"><b>Email:</b> {user?.email}</Typography>
            <Typography variant="body1"><b>Category:</b> {user?.category}</Typography>
            <Typography variant="body1"><b>Trainer Name:</b> {user?.fullName}</Typography>
            <Typography variant="body1"><b>Organization Phone:</b> {user?.organizationPhone}</Typography>
            <Typography variant="body1"><b>Country:</b> {user?.country}</Typography>
            <Typography variant="body1"><b>State:</b> {user?.state}</Typography>
            <Typography variant="body1"><b>City:</b> {user?.city}</Typography>
            <Typography variant="body1"><b>Pin Code:</b> {user?.pinCode}</Typography>
            <Typography variant="body1"><b>Address:</b> {user?.address}</Typography>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
};

export default Profile; 