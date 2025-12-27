import React from 'react';
import './EmotionHistory.css';

const emotionColors = {
  happy: { color: '#FFD700', emoji: '😊' },
  sad: { color: '#2196F3', emoji: '😢' },
  angry: { color: '#F44336', emoji: '😠' },
  neutral: { color: '#9E9E9E', emoji: '😐' },
  excited: { color: '#FF9800', emoji: '🤩' },
  calm: { color: '#4CAF50', emoji: '😌' }
};

function EmotionHistory({ history }) {
  if (history.length === 0) {
    return (
      <div className="emotion-history">
        <h2>Emotion History</h2>
        <div className="history-empty">
          <p>No emotions detected yet</p>
          <p className="empty-subtitle">Start recording to see emotion history</p>
        </div>
      </div>
    );
  }

  return (
    <div className="emotion-history">
      <h2>Emotion History</h2>
      <div className="history-list">
        {history.slice().reverse().map((emotion, index) => {
          const emotionData = emotionColors[emotion.emotion] || emotionColors.neutral;
          const confidencePercentage = Math.round(emotion.confidence * 100);
          
          return (
            <div 
              key={index} 
              className="history-item"
              style={{ 
                borderLeftColor: emotionData.color,
                animationDelay: `${index * 0.1}s`
              }}
            >
              <div className="history-item-header">
                <span className="history-emoji">{emotionData.emoji}</span>
                <span className="history-emotion">{emotion.emotion}</span>
                <span className="history-confidence">{confidencePercentage}%</span>
              </div>
              <div className="history-item-footer">
                <span className="history-time">
                  {new Date(emotion.timestamp).toLocaleTimeString()}
                </span>
                <div className="history-bar">
                  <div 
                    className="history-bar-fill"
                    style={{ 
                      width: `${confidencePercentage}%`,
                      backgroundColor: emotionData.color
                    }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default EmotionHistory;



