const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
const multer = require('multer');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Configure multer for file uploads
const upload = multer({
  dest: 'uploads/',
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept audio files
    if (file.mimetype.startsWith('audio/')) {
      cb(null, true);
    } else {
      cb(new Error('Only audio files are allowed'), false);
    }
  }
});

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Emotion detection logic
// In a production app, you'd use a proper ML model or API
// For this demo, we'll simulate emotion detection based on audio features
function detectEmotion(audioData) {
  // Simulate emotion detection
  // In reality, you'd analyze:
  // - Pitch (fundamental frequency)
  // - Energy/amplitude
  // - Speech rate
  // - Spectral features
  
  const emotions = ['happy', 'sad', 'angry', 'neutral', 'excited', 'calm'];
  
  // Simulate detection with some randomness for demo
  // In production, use actual audio analysis
  const randomEmotion = emotions[Math.floor(Math.random() * emotions.length)];
  
  // Calculate confidence (simulated)
  const confidence = Math.random() * 0.3 + 0.7; // 70-100%
  
  return {
    emotion: randomEmotion,
    confidence: Math.round(confidence * 100) / 100,
    timestamp: new Date().toISOString()
  };
}

// WebSocket connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('audio-chunk', (audioData) => {
    // Process audio chunk and detect emotion
    const emotionResult = detectEmotion(audioData);
    
    // Send emotion result back to client
    socket.emit('emotion-detected', emotionResult);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// REST API endpoint for audio file processing
app.post('/api/analyze-audio-file', upload.single('audio'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No audio file provided' });
    }

    // Read the uploaded file
    const filePath = req.file.path;
    const fileBuffer = fs.readFileSync(filePath);
    
    // Process the audio file
    // In a real implementation, you would:
    // 1. Decode the audio file
    // 2. Extract audio features
    // 3. Run through ML model
    // For now, we'll simulate the detection
    
    const emotionResult = detectEmotion(fileBuffer);
    
    // Clean up uploaded file
    fs.unlinkSync(filePath);
    
    res.json(emotionResult);
  } catch (error) {
    console.error('Error processing audio file:', error);
    
    // Clean up file if it exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    
    res.status(500).json({ error: 'Failed to process audio file' });
  }
});

// REST API endpoint for audio data processing (legacy support)
app.post('/api/analyze-audio', (req, res) => {
  try {
    const { audioData } = req.body;
    
    if (!audioData) {
      return res.status(400).json({ error: 'No audio data provided' });
    }

    const emotionResult = detectEmotion(audioData);
    res.json(emotionResult);
  } catch (error) {
    console.error('Error processing audio:', error);
    res.status(500).json({ error: 'Failed to process audio' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Emotion Speech Detector API is running' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

