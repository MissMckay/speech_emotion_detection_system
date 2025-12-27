import React, { useRef, useEffect, useState } from 'react';
import axios from 'axios';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMicrophone, faSquare, faMagnifyingGlass, faFolderOpen } from '@fortawesome/free-solid-svg-icons';
import './AudioRecorder.css';

const API_URL = 'http://localhost:5000';

function AudioRecorder({ onEmotionDetected, isAnalyzing, setIsAnalyzing, autoAnalyze = false }) {
  const mediaStreamRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const animationFrameRef = useRef(null);
  const canvasRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordedAudio, setRecordedAudio] = useState(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);

  useEffect(() => {
    return () => {
      stopRecording();
    };
  }, []);

  useEffect(() => {
    let interval = null;
    if (isRecording) {
      interval = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
    } else {
      setRecordingDuration(0);
    }
    return () => clearInterval(interval);
  }, [isRecording]);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true
        } 
      });
      
      mediaStreamRef.current = stream;
      audioChunksRef.current = [];
      setRecordedAudio(null);
      setIsRecording(true);

      // Set up MediaRecorder to capture audio
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedAudio({ blob: audioBlob, url: audioUrl });

        if (autoAnalyze && audioBlob.size > 0) {
          analyzeAudio(audioBlob);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100); // Collect data every 100ms

      // Set up audio context for visualization
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      
      analyser.fftSize = 2048;
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      
      // Start visualization
      visualizeAudio(analyser);
    } catch (error) {
      console.error('Error accessing microphone:', error);
      alert('Could not access microphone. Please check permissions.');
    }
  };

  const visualizeAudio = (analyser) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const canvasCtx = canvas.getContext('2d');
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);
    
    const draw = () => {
      if (!mediaStreamRef.current) return;
      
      animationFrameRef.current = requestAnimationFrame(draw);
      
      analyser.getByteFrequencyData(dataArray);
      
      canvasCtx.fillStyle = 'rgb(240, 240, 240)';
      canvasCtx.fillRect(0, 0, canvas.width, canvas.height);
      
      const barWidth = (canvas.width / bufferLength) * 2.5;
      let barHeight;
      let x = 0;
      
      for (let i = 0; i < bufferLength; i++) {
        barHeight = (dataArray[i] / 255) * canvas.height;
        
        const r = barHeight + 25;
        const g = 250 - barHeight;
        const b = 50;
        
        canvasCtx.fillStyle = `rgb(${r},${g},${b})`;
        canvasCtx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);
        
        x += barWidth + 1;
      }
    };
    
    draw();
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    
    setIsRecording(false);
    
    // Clear canvas
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const analyzeAudio = async (audioBlob) => {
    if (!audioBlob) return;

    setIsAnalyzing(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.webm');

      const response = await axios.post(`${API_URL}/api/analyze-audio-file`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data && onEmotionDetected) {
        onEmotionDetected(response.data);
      }
    } catch (error) {
      console.error('Error analyzing audio:', error);
      alert('Failed to analyze audio. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('audio/')) {
        alert('Please upload an audio file');
        return;
      }
      
      setUploadedFile(file);
      setRecordedAudio(null); // Clear any recorded audio
      
      // Auto-analyze uploaded file
      const reader = new FileReader();
      reader.onload = (e) => {
        const blob = new Blob([e.target.result], { type: file.type });
        analyzeAudio(blob);
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleAnalyzeRecorded = () => {
    if (recordedAudio && recordedAudio.blob) {
      analyzeAudio(recordedAudio.blob);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="audio-recorder">
      <div className="recorder-controls">
        <button
          className={`record-button ${isRecording ? 'recording' : ''}`}
          onClick={toggleRecording}
          disabled={isAnalyzing}
        >
          <span className="record-icon">
            <FontAwesomeIcon icon={isRecording ? faSquare : faMicrophone} />
          </span>
          <span className="record-text">
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </span>
        </button>
        
        {isRecording && (
          <div className="recording-duration">
            Duration: {formatDuration(recordingDuration)}
          </div>
        )}
        
        <div className={`recording-indicator ${isRecording ? 'active' : ''}`}>
          <span className="indicator-dot"></span>
          {isRecording ? 'Recording...' : 'Not Recording'}
        </div>
      </div>

      {recordedAudio && (
        <div className="recorded-audio-section">
          <div className="audio-preview">
            <audio controls src={recordedAudio.url} style={{ width: '100%' }} />
          </div>
          <button
            className="analyze-button"
            onClick={handleAnalyzeRecorded}
            disabled={isAnalyzing}
          >
          {isAnalyzing ? (
            'Analyzing...'
          ) : (
            <>
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              <span>Analyze Recording</span>
            </>
          )}
          </button>
        </div>
      )}

      <div className="file-upload-section">
        <div className="upload-divider">
          <span>OR</span>
        </div>
        <label className={`file-upload-label ${isAnalyzing ? 'disabled' : ''}`}>
          <input
            type="file"
            accept="audio/*"
            onChange={handleFileUpload}
            disabled={isAnalyzing}
            style={{ display: 'none' }}
          />
          <span className="upload-button">
            <FontAwesomeIcon icon={faFolderOpen} />
            <span>Upload Audio File</span>
          </span>
        </label>
        {uploadedFile && (
          <div className="uploaded-file-info">
            <p>📄 {uploadedFile.name}</p>
            {isAnalyzing && <p className="analyzing-text">Analyzing...</p>}
          </div>
        )}
      </div>
      
      <div className="audio-visualizer">
        <canvas
          ref={canvasRef}
          width={600}
          height={150}
          className="visualizer-canvas"
        />
      </div>
      
      <div className="recorder-info">
        <p>Record audio or upload a file to analyze emotions</p>
        <p className="info-note">
          Supported formats: WebM, MP3, WAV, OGG
        </p>
      </div>
    </div>
  );
}

export default AudioRecorder;

