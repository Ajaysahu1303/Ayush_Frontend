import React, { useState, useRef, useEffect } from 'react';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Box,
  AppBar,
  Toolbar,
  Button,
  TextField,
  IconButton,
  CircularProgress,
  Paper,
  Avatar
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import ChatIcon from '@mui/icons-material/Chat';
import { Link } from 'react-router-dom';
import api from '../utils/api';

const TYPING_SPEED = 20; // ms per character

const Chatbot = () => {
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Hello! How can I assist you with your AYUSH application today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typing]);

  // Typing effect for bot answer
  const typeBotMessage = (fullText) => {
    setTyping(true);
    let i = 0;
    const type = () => {
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        if (last.sender === 'bot') {
          // Update the last bot message
          return [
            ...prev.slice(0, -1),
            { sender: 'bot', text: fullText.slice(0, i) }
          ];
        } else {
          // Add a new bot message
          return [...prev, { sender: 'bot', text: fullText.slice(0, i) }];
        }
      });
      if (i < fullText.length) {
        i++;
        setTimeout(type, TYPING_SPEED);
      } else {
        setTyping(false);
      }
    };
    type();
  };

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);
    try {
      const res = await api.post('/api/chatbot/chat', { message: userMessage.text });
      if (res.data.status === 'success') {
        // Add an empty bot message, then type it out
        setMessages((prev) => [...prev, { sender: 'bot', text: '' }]);
        typeBotMessage(res.data.response);
      } else {
        setMessages((prev) => [...prev, { sender: 'bot', text: 'Sorry, I could not process your request.' }]);
      }
    } catch (err) {
      console.error('Chatbot error:', err);
      setMessages((prev) => [...prev, { sender: 'bot', text: 'Sorry, there was an error connecting to the chatbot.' }]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleClear = async () => {
    setMessages([{ sender: 'bot', text: 'Hello! How can I assist you with your AYUSH application today?' }]);
    try {
      await api.post('/api/chatbot/clear');
    } catch (err) {
      console.error('Clear chat error:', err);
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            AYUSH Startup Portal - Chatbot
          </Typography>
          <Button color="inherit" component={Link} to="/dashboard">
            Dashboard
          </Button>
          <Button color="inherit" component={Link} to="/application">
            Application
          </Button>
          <Button color="inherit" component={Link} to="/profile">
            Profile
          </Button>
        </Toolbar>
      </AppBar>
      <Container maxWidth="sm" sx={{ mt: 4, mb: 4 }}>
        <Card>
          <CardContent>
            <Box display="flex" alignItems="center" mb={2}>
              <ChatIcon color="primary" sx={{ fontSize: 32, mr: 1 }} />
              <Typography variant="h5">AI Chatbot</Typography>
            </Box>
            <Paper variant="outlined" sx={{ height: 350, overflowY: 'auto', p: 2, mb: 2, bgcolor: '#f9f9f9' }}>
              {messages.map((msg, idx) => (
                <Box key={idx} display="flex" mb={1} justifyContent={msg.sender === 'user' ? 'flex-end' : 'flex-start'}>
                  {msg.sender === 'bot' && <Avatar sx={{ bgcolor: 'primary.main', mr: 1 }}>🤖</Avatar>}
                  <Box
                    sx={{
                      bgcolor: msg.sender === 'user' ? '#1976d2' : '#e0e0e0',
                      color: msg.sender === 'user' ? 'white' : 'black',
                      px: 2,
                      py: 1,
                      borderRadius: 2,
                      maxWidth: '75%',
                      wordBreak: 'break-word',
                    }}
                  >
                    {msg.text}
                    {typing && idx === messages.length - 1 && msg.sender === 'bot' && <span className="typing-cursor">|</span>}
                  </Box>
                  {msg.sender === 'user' && <Avatar sx={{ bgcolor: 'secondary.main', ml: 1 }}>🧑</Avatar>}
                </Box>
              ))}
              <div ref={messagesEndRef} />
            </Paper>
            <Box display="flex" gap={1}>
              <TextField
                fullWidth
                placeholder="Type your message..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleInputKeyDown}
                disabled={loading || typing}
                multiline
                minRows={1}
                maxRows={4}
              />
              <IconButton color="primary" onClick={handleSend} disabled={loading || typing || !input.trim()}>
                {loading || typing ? <CircularProgress size={24} /> : <SendIcon />}
              </IconButton>
              <Button onClick={handleClear} color="secondary" variant="outlined">Clear</Button>
            </Box>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
};

export default Chatbot; 