import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Box,
  Container,
  Grid,
  Card,
  CardContent,
  Button,
  Avatar,
  CircularProgress,
  Alert,
  Divider,
  Stepper,
  Step,
  StepLabel
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import AssignmentIcon from '@mui/icons-material/Assignment';
import ChatIcon from '@mui/icons-material/Chat';
import LogoutIcon from '@mui/icons-material/Logout';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import DescriptionIcon from '@mui/icons-material/Description';
import api from '../utils/api';

const drawerWidth = 220;

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [application, setApplication] = useState(null);
  const [hasApplication, setHasApplication] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [applications, setApplications] = useState([]);
  const [statusHistory, setStatusHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await api.get('/api/dashboard/data');
        if (res.data.status === 'success') {
          setUser(res.data.user);
          setApplication(res.data.application || null);
          setHasApplication(res.data.hasApplication);
          // Only fetch status history for admins
          if (
            res.data.application &&
            res.data.application.id &&
            res.data.user &&
            res.data.user.role === 'ADMIN'
          ) {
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
          setError(res.data.message || 'Failed to load dashboard');
        }
        // Fetch all applications for the user
        const appsRes = await api.get('/api/application/my');
        if (appsRes.data.status === 'success') {
          setApplications(appsRes.data.applications);
        }
      } catch (err) {
        console.error('Dashboard fetch error:', err);
        if (err.response?.status === 401) {
          setError('Please login to access the dashboard');
          navigate('/login');
        } else {
          setError(err.response?.data?.message || 'Failed to load dashboard');
        }
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [navigate]);

  const handleDrawerToggle = () => {
    setDrawerOpen(!drawerOpen);
  };

  const handleLogout = async () => {
    if (user?.username) {
      localStorage.setItem('lastUsername', user.username);
    }
    try {
      await api.post('/api/auth/logout');
      window.location.href = '/login';
    } catch (err) {
      console.error('Logout error:', err);
      // Force redirect even if logout fails
      window.location.href = '/login';
    }
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleString();
  };

  const drawer = (
    <Box sx={{ width: drawerWidth }} role="presentation" onClick={handleDrawerToggle}>
      <Toolbar />
      <Divider />
      <List>
        <ListItem button component={Link} to="/dashboard">
          <ListItemIcon><HomeIcon /></ListItemIcon>
          <ListItemText primary="Dashboard" />
        </ListItem>
        <ListItem button component={Link} to="/application">
          <ListItemIcon><AssignmentIcon /></ListItemIcon>
          <ListItemText primary="Application" />
        </ListItem>
        <ListItem button component={Link} to="/profile">
          <ListItemIcon><PersonIcon /></ListItemIcon>
          <ListItemText primary="Profile" />
        </ListItem>
        <ListItem button component={Link} to="/chatbot">
          <ListItemIcon><ChatIcon /></ListItemIcon>
          <ListItemText primary="Chatbot" />
        </ListItem>
        <ListItem button onClick={handleLogout}>
          <ListItemIcon><LogoutIcon /></ListItemIcon>
          <ListItemText primary="Logout" />
        </ListItem>
      </List>
      <Divider />
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <InfoIcon color="primary" />
        <Typography variant="caption" color="textSecondary">
          AYUSH Startup Portal
        </Typography>
      </Box>
    </Box>
  );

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
          <Button variant="contained" onClick={() => navigate('/login')}>Go to Login</Button>
        </Box>
      </Container>
    );
  }

  return (
    <Box sx={{ display: 'flex' }}>
      {/* AppBar */}
      <AppBar position="fixed" sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}>
        <Toolbar>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap component="div" sx={{ flexGrow: 1 }}>
            AYUSH Startup Portal
          </Typography>
          <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>{user?.fullName?.[0] || user?.username?.[0]}</Avatar>
          <Typography variant="subtitle1">{user?.fullName || user?.username}</Typography>
        </Toolbar>
      </AppBar>

      {/* Drawer (Sidebar) */}
      <Drawer
        variant="temporary"
        open={drawerOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', sm: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8, width: { sm: `calc(100% - ${drawerWidth}px)` } }}>
        <Container maxWidth="lg">
          <Grid container spacing={3}>
            {/* Welcome Banner */}
            <Grid item xs={12}>
              <Card sx={{ background: 'linear-gradient(90deg, #1976d2 0%, #42a5f5 100%)', color: 'white', mb: 2 }}>
                <CardContent>
                  <Typography variant="h4" gutterBottom>
                    Welcome, {user?.username}!
                  </Typography>
                  <Typography variant="subtitle1">
                    Empowering your AYUSH startup journey.
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Profile Card */}
            <Grid item xs={12} md={4}>
              <Card>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>{user?.fullName?.[0] || user?.username?.[0]}</Avatar>
                    <Box>
                      <Typography variant="h6">{user?.fullName || user?.username}</Typography>
                      <Typography variant="body2" color="textSecondary">{user?.email}</Typography>
                    </Box>
                  </Box>
                  <Divider sx={{ mb: 1 }} />
                  <Typography variant="body2"><b>Category:</b> {user?.category}</Typography>
                  <Typography variant="body2"><b>Trainer Name:</b> {user?.fullName}</Typography>
                  <Typography variant="body2"><b>Organization Phone:</b> {user?.organizationPhone}</Typography>
                  <Typography variant="body2"><b>Country:</b> {user?.country}</Typography>
                  <Typography variant="body2"><b>State:</b> {user?.state}</Typography>
                  <Typography variant="body2"><b>City:</b> {user?.city}</Typography>
                  <Typography variant="body2"><b>Pin Code:</b> {user?.pinCode}</Typography>
                  <Typography variant="body2"><b>Address:</b> {user?.address}</Typography>
                </CardContent>
              </Card>
            </Grid>

            {/* Application Card */}
            <Grid item xs={12} md={4}>
              <Card sx={{ borderLeft: '5px solid #1976d2' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <AssignmentIcon color="primary" sx={{ fontSize: 32, mr: 1 }} />
                    <Typography variant="h6">Application</Typography>
                  </Box>
                  {hasApplication && application ? (
                    <>
                      <Typography variant="body2"><b>Status:</b> {application.status}</Typography>
                      <Typography variant="body2"><b>Application ID:</b> {application.id}</Typography>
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
                      {application.status === 'DRAFT' && (
                        <Button 
                          variant="contained" 
                          sx={{ mt: 2 }} 
                          component={Link} 
                          to="/application"
                        >
                          Complete Application
                        </Button>
                      )}
                    </>
                  ) : (
                    <>
                      <Typography>No application found.</Typography>
                      <Button 
                        variant="contained" 
                        sx={{ mt: 2 }} 
                        component={Link} 
                        to="/application"
                      >
                        Fill Application Form
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </Grid>

            {/* Chatbot Card */}
            <Grid item xs={12} md={4}>
              <Card sx={{ borderLeft: '5px solid #43a047' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <ChatIcon color="success" sx={{ fontSize: 32, mr: 1 }} />
                    <Typography variant="h6">AI Chatbot</Typography>
                  </Box>
                  <Typography variant="body2" mb={2}>
                    Need help? Ask our AI assistant for guidance on your application process.
                  </Typography>
                  <Button 
                    variant="outlined" 
                    color="success" 
                    component={Link} 
                    to="/chatbot"
                  >
                    Open Chatbot
                  </Button>
                </CardContent>
              </Card>
            </Grid>

            {/* Quick Actions Card */}
            <Grid item xs={12}>
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Box display="flex" gap={2} flexWrap="wrap" justifyContent="center">
                    <Button variant="contained" color="primary" component={Link} to="/application" startIcon={<AssignmentIcon />}>Application Form</Button>
                    <Button variant="contained" color="secondary" component={Link} to="/profile" startIcon={<PersonIcon />}>Profile</Button>
                    <Button variant="contained" color="success" component={Link} to="/chatbot" startIcon={<ChatIcon />}>Chatbot</Button>
                    <Button variant="outlined" color="error" onClick={handleLogout} startIcon={<LogoutIcon />}>Logout</Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>

            {/* My Applications List */}
            <Grid item xs={12}>
              <Card sx={{ mt: 2 }}>
                <CardContent>
                  <Box display="flex" alignItems="center" mb={2}>
                    <DescriptionIcon color="primary" sx={{ fontSize: 28, mr: 1 }} />
                    <Typography variant="h6">My Applications</Typography>
                    <Box flexGrow={1} />
                    <Button variant="contained" color="primary" component={Link} to="/application">
                      + New Application
                    </Button>
                  </Box>
                  {applications.length === 0 ? (
                    <Typography>No applications found. Click 'New Application' to apply.</Typography>
                  ) : (
                    <Box>
                      {applications.map((app) => (
                        <Card key={app.id} sx={{ mb: 2, background: '#f5f5f5' }}>
                          <CardContent>
                            <Typography variant="subtitle1"><b>Application ID:</b> {app.id}</Typography>
                            <Typography variant="body2"><b>Status:</b> {app.status}</Typography>
                            <Typography variant="body2"><b>Company Name:</b> {app.companyName}</Typography>
                            <Typography variant="body2"><b>Business Category:</b> {app.businessCategory}</Typography>
                            <Typography variant="body2"><b>Submitted At:</b> {app.submittedAt || 'Not submitted'}</Typography>
                          </CardContent>
                        </Card>
                      ))}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default Dashboard; 