import React from 'react';
import './EmotionVisualizer.css';

const emotionColors = {
  happy: { color: '#FFD700', emoji: '😊', bg: '#FFF9C4' },
  sad: { color: '#2196F3', emoji: '😢', bg: '#BBDEFB' },
  angry: { color: '#F44336', emoji: '😠', bg: '#FFCDD2' },
  neutral: { color: '#9E9E9E', emoji: '😐', bg: '#E0E0E0' },
  excited: { color: '#FF9800', emoji: '🤩', bg: '#FFE0B2' },
  calm: { color: '#4CAF50', emoji: '😌', bg: '#C8E6C9' }
};

function EmotionVisualizer({ emotion }) {
  if (!emotion) {
    return (
      <div className="emotion-visualizer">
        <div className="emotion-card no-emotion">
          <div className="emotion-icon">🎤</div>
          <h2>Ready to Detect</h2>
          <p>Start recording to detect emotions in real-time</p>
        </div>
      </div>
    );
  }

  const emotionData = emotionColors[emotion.emotion] || emotionColors.neutral;
  const confidencePercentage = Math.round(emotion.confidence * 100);

  return (
    <div className="emotion-visualizer">
      <div 
        className="emotion-card active"
        style={{ 
          backgroundColor: emotionData.bg,
          borderColor: emotionData.color
        }}
      >
        <div className="emotion-icon-large">{emotionData.emoji}</div>
        <h2 className="emotion-name">{emotion.emotion.toUpperCase()}</h2>
        <div className="confidence-meter">
          <div className="confidence-label">Confidence</div>
          <div className="confidence-bar-container">
            <div 
              className="confidence-bar"
              style={{ 
                width: `${confidencePercentage}%`,
                backgroundColor: emotionData.color
              }}
            >
              <span className="confidence-value">{confidencePercentage}%</span>
            </div>
          </div>
        </div>
        <div className="timestamp">
          {new Date(emotion.timestamp).toLocaleTimeString()}
        </div>
      </div>
    </div>
  );
}

export default EmotionVisualizer;



