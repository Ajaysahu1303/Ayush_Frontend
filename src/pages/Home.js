import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "../App.css";
import {
  Container,
  Typography,
  Button,
  Box,
  Card,
  CardContent,
  Grid,
  AppBar,
  Toolbar
} from "@mui/material";
import { inertia, motion } from "framer-motion";  // ✅ import framer motion

const Home = () => {
  const cardData = [
    {
      title: "Ayurveda",
      desc: "Traditional Indian system of medicine focusing on natural healing and wellness.",
      bg: "/images/ayurveda.jpg",
    },
    {
      title: "Yoga & Naturopathy",
      desc: "Holistic approach to health through yoga, meditation, and natural therapies.",
      bg: "/images/yoga.jpg",
    },
    {
      title: "Unani & Siddha",
      desc: "Ancient healing systems with proven effectiveness in modern healthcare.",
      bg: "/images/unani.jpg",
    },
    {
      title: "Homeopathy",
      desc: "Homeopathy is a system of medicine that uses very small doses of natural substances.",
      bg: "/images/homeopathy.jpg",
    },
  ];

  // Animation variants for letters
  const letterAnimation = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: { delay: i * 0.1, duration: 0.5 },
    }),
  };

  const headingText = "Welcome to AYUSH Startup Portal";

  // Typing effect state
  const [visibleCount, setVisibleCount] = useState(0);

  useEffect(() => {
    if (visibleCount < headingText.length) {
      const timeout = setTimeout(() => {
        setVisibleCount(visibleCount + 1);
      }, 100); // Typing speed in ms
      return () => clearTimeout(timeout);
    }
  }, [visibleCount, headingText.length]);

  return (
    <div>
      {/* ===== Navbar ===== */}
      <AppBar position="static" color="primary">
        <Toolbar>
          <Typography
            variant="h6"
            component={Link}
            to="/"
            style={{ flexGrow: 1, textDecoration: "none", color: "white" }}
          >
            <img className="img1"
              src="/images/ayush_logo.png" 
              alt="AYUSH Logo"
            />
          </Typography>

          <Button className="btn" color="inherit" component={Link} to="/">
            Home
          </Button>
          <Button className="btn" color="inherit" component={Link} to="/login">
            Login
          </Button>
          <Button className="btn" color="inherit" component={Link} to="/register">
            Register
          </Button>
        </Toolbar>
      </AppBar>

      {/* ===== Hero Section ===== */}
      <Container maxWidth="lg" sx={{ mt: 6 }}>
        <Box textAlign="center" mb={6}>

          {/* Typing Effect Heading */}
          <Typography variant="h2" component="h1" gutterBottom>
            {headingText.split("").map((char, i) =>
              i < visibleCount ? (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    ease: "easeOut"
                  }}
                  style={{
                    display: "inline-block",
                    marginRight: char === " " ? "8px" : "0px",
                  }}
                >
                  {char}
                </motion.span>
              ) : null
            )}
          </Typography>


    


          <p className="emp1" variant="h5" color="textSecondary" font-family="poppins" font-weight="700" paragraph>
            Empowering Traditional Medicine Startups
          </p>
          <Typography variant="body1" paragraph>
            Join the revolution in traditional medicine and wellness. Register
            your startup and get access to government support, funding
            opportunities, and expert guidance.
          </Typography>
          <Box mt={3}>
            <Button className="b_1"
              variant="contained"
              size="large"
              component={Link}
              to="/register"
              sx={{ mr: 2, borderRadius: "20px", px: 3 }}
            >
              Get Started
            </Button>
            <Button className="b_1"
              variant="outlined"
              size="large"
              component={Link}
              to="/login"
              sx={{ borderRadius: "20px", px: 3 }}
            >
              Sign In
            </Button>
          </Box>
        </Box>

        {/* ===== Cards Section ===== */}
        <Box display="flex" justifyContent="center">
          <Grid container spacing={4} sx={{ mb: 6 }} justifyContent="center">
            {cardData.map((item, index) => (
              <Grid item xs={12} sm={6} md={6} key={index}>
                <Box
                  sx={{
                    height: "100%",
                    display: "flex",
                    justifyContent: "center",
                  }}
                >
                  <Card
                    sx={{
                      width: "100%",
                      maxWidth: 490,
                      minHeight: 180,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      boxShadow: 4,
                      backgroundImage: `url(${item.bg})`,
                      backgroundSize: "cover",
                      backgroundPosition: "center",
                      color: "white",
                      borderRadius: "16px",
                      position: "relative",
                      transition:
                        "transform 0.3s ease, box-shadow 0.3s ease",
                      "&:hover": {
                        transform: "scale(1.03)",
                        boxShadow: 6,
                      },
                    }}
                  >
                    {/* Overlay */}
                    <Box
                      sx={{
                        position: "absolute",
                        inset: 0,
                        background: "rgba(0,0,0,0.5)",
                        borderRadius: "inherit",
                      }}
                    />
                    <CardContent
                      sx={{ flexGrow: 1, position: "relative", zIndex: 1 }}
                    >
                      <Typography variant="h5" gutterBottom>
                        {item.title}
                      </Typography>
                      <Typography variant="body2">{item.desc}</Typography>
                    </CardContent>
                  </Card>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* ===== Footer CTA ===== */}
        <Box textAlign="center" mt={6} mb={6}>
          <Typography variant="h4" gutterBottom>
            Ready to Start Your Journey?
          </Typography>
          <Typography variant="body1" paragraph>
            Create your account and begin your application process today.
          </Typography>
          <Button
            variant="contained"
            size="large"
            component={Link}
            to="/register"
          >
            Register Now
          </Button>
        </Box>
      </Container>
    </div>
  );
};

export default Home;
