# 🎤 Real-Time Emotion Speech Detector

A real-time emotion detection application that analyzes speech patterns to identify emotions using React and Node.js with WebSocket communication.

## Features

- 🎙️ **Real-time Audio Recording**: Capture audio directly from your microphone
- 🎨 **Live Visualization**: See audio waveforms in real-time
- 😊 **Emotion Detection**: Detects emotions like happy, sad, angry, neutral, excited, and calm
- 📊 **Confidence Scores**: Shows confidence percentage for each detected emotion
- 📈 **Emotion History**: View a timeline of detected emotions
- 🔄 **WebSocket Communication**: Real-time bidirectional communication between client and server
- 💻 **Modern UI**: Beautiful, responsive design with smooth animations

## Tech Stack

### Backend
- **Node.js** with Express
- **Socket.IO** for WebSocket communication
- **CORS** for cross-origin requests

### Frontend
- **React** 18
- **Socket.IO Client** for real-time updates
- **Web Audio API** for audio processing
- **Canvas API** for audio visualization

## Installation

1. **Clone or navigate to the project directory**

2. **Install dependencies for both server and client:**
   ```bash
   npm run install-all
   ```

   Or install separately:
   ```bash
   # Install server dependencies
   npm install

   # Install client dependencies
   cd client
   npm install
   ```

## Running the Application

### Option 1: Run both server and client together
```bash
npm run dev
```

### Option 2: Run separately

**Terminal 1 - Start the server:**
```bash
npm run server
```

**Terminal 2 - Start the client:**
```bash
npm run client
```

The application will be available at:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:5000

## Usage

1. **Grant Microphone Permission**: When you start the app, your browser will ask for microphone access. Click "Allow".

2. **Start Recording**: Click the "Start Recording" button to begin capturing audio.

3. **View Results**: 
   - The current detected emotion will appear in the main visualization card
   - Audio waveform will be displayed in real-time
   - Emotion history will populate on the right side

4. **Stop Recording**: Click "Stop Recording" to end the session.

## Project Structure

```
emotion-speech-detector/
├── server/
│   └── index.js          # Express server with Socket.IO
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── AudioRecorder.js
│   │   │   ├── AudioRecorder.css
│   │   │   ├── EmotionVisualizer.js
│   │   │   ├── EmotionVisualizer.css
│   │   │   ├── EmotionHistory.js
│   │   │   └── EmotionHistory.css
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── package.json
└── README.md
```

## API Endpoints

### WebSocket Events

**Client → Server:**
- `audio-chunk`: Sends audio data for processing

**Server → Client:**
- `emotion-detected`: Returns detected emotion with confidence score

### REST API

- `GET /api/health`: Health check endpoint
- `POST /api/analyze-audio`: Analyze audio data (alternative to WebSocket)

## How It Works

1. **Audio Capture**: The React app uses the Web Audio API to capture audio from the user's microphone.

2. **Real-time Processing**: Audio chunks are sent to the server via WebSocket every 500ms.

3. **Emotion Detection**: The server processes the audio data and detects emotions based on audio features (currently simulated for demo purposes).

4. **Visualization**: Detected emotions are sent back to the client and displayed in real-time with confidence scores.

## Note on Emotion Detection

The current implementation uses a simulated emotion detection algorithm for demonstration purposes. In a production environment, you would integrate with:

- **Machine Learning Models**: TensorFlow.js, PyTorch models
- **Cloud APIs**: Google Cloud Speech-to-Text, Azure Cognitive Services, AWS Transcribe
- **Specialized Libraries**: librosa, openSMILE for audio feature extraction
- **Custom ML Models**: Trained on emotion-labeled speech datasets

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari (may require additional permissions)

**Note**: HTTPS is required for microphone access in production. For local development, `localhost` works without HTTPS.

## Future Enhancements

- [ ] Integrate actual ML model for emotion detection
- [ ] Add more emotion categories
- [ ] Export emotion history as CSV/JSON
- [ ] Add audio playback of recorded segments
- [ ] Implement user authentication
- [ ] Add emotion statistics and analytics
- [ ] Support for multiple languages
- [ ] Mobile app version

## Troubleshooting

### Microphone not working
- Check browser permissions for microphone access
- Ensure you're using HTTPS or localhost
- Try refreshing the page and granting permissions again

### Connection issues
- Verify the server is running on port 5000
- Check that no firewall is blocking the connection
- Ensure CORS is properly configured

### No emotions detected
- Make sure you're speaking clearly into the microphone
- Check that the recording indicator shows "Recording..."
- Verify WebSocket connection status (should show "Connected")

## License

ISC

## Contributing

Feel free to submit issues and enhancement requests!



