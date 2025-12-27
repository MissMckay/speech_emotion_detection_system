import React, { useState, useEffect, useMemo, useRef } from 'react';
import io from 'socket.io-client';
import { BrowserRouter as Router, Routes, Route, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGaugeSimpleHigh,
  faClockRotateLeft,
  faSliders,
  faMicrophoneLines,
  faServer,
  faUserCircle,
  faRotateRight,
  faDownload,
} from '@fortawesome/free-solid-svg-icons';
import './App.css';
import EmotionVisualizer from './components/EmotionVisualizer';
import AudioRecorder from './components/AudioRecorder';
import EmotionHistory from './components/EmotionHistory';

const SOCKET_URL = 'http://localhost:5000';

function App() {
  const [isConnected, setIsConnected] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [emotionHistory, setEmotionHistory] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [settings, setSettings] = useState({
    recordingMode: 'record',
    autoAnalyze: true,
    notifications: {
      alerts: true,
      summaries: false,
    },
    retentionDays: 30,
    exportFormat: 'csv',
  });
  const [settingsSaved, setSettingsSaved] = useState(false);
  const socketRef = useRef(null);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: faGaugeSimpleHigh, end: true },
    { path: '/history', label: 'History', icon: faClockRotateLeft },
    { path: '/settings', label: 'Settings', icon: faSliders },
  ];

  const emotionStats = useMemo(() => {
    if (emotionHistory.length === 0) {
      return {
        total: 0,
        avgConfidence: 0,
        distribution: [],
        topEmotion: null,
        lastTimestamp: null,
      };
    }

    const counts = {};
    let confidenceSum = 0;
    emotionHistory.forEach(item => {
      counts[item.emotion] = (counts[item.emotion] || 0) + 1;
      confidenceSum += item.confidence * 100;
    });

    const distribution = Object.entries(counts)
      .map(([emotion, count]) => ({
        emotion,
        count,
        percentage: Math.round((count / emotionHistory.length) * 100),
      }))
      .sort((a, b) => b.count - a.count);

    return {
      total: emotionHistory.length,
      avgConfidence: Math.round(confidenceSum / emotionHistory.length),
      distribution,
      topEmotion: distribution[0]?.emotion || null,
      lastTimestamp: emotionHistory[emotionHistory.length - 1]?.timestamp || null,
    };
  }, [emotionHistory]);

  useEffect(() => {
    socketRef.current = io(SOCKET_URL);

    socketRef.current.on('connect', () => {
      setIsConnected(true);
    });

    socketRef.current.on('disconnect', () => {
      setIsConnected(false);
    });

    socketRef.current.on('emotion-detected', (emotionData) => {
      setCurrentEmotion(emotionData);
      setEmotionHistory(prev => [...prev.slice(-19), emotionData]);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
      }
    };
  }, []);

  const handleEmotionDetected = (emotionData) => {
    setCurrentEmotion(emotionData);
    setEmotionHistory(prev => [...prev.slice(-19), emotionData]);
  };

  const handleRecordingModeChange = (mode) => {
    setSettings(prev => ({ ...prev, recordingMode: mode }));
  };

  const handleToggleChange = (key) => {
    setSettings(prev => ({
      ...prev,
      notifications: {
        ...prev.notifications,
        [key]: !prev.notifications[key],
      },
    }));
  };

  const handleAutoAnalyzeChange = () => {
    setSettings(prev => ({ ...prev, autoAnalyze: !prev.autoAnalyze }));
  };

  const handleRetentionChange = (value) => {
    setSettings(prev => ({ ...prev, retentionDays: Number(value) }));
  };

  const handleExportFormatChange = (value) => {
    setSettings(prev => ({ ...prev, exportFormat: value }));
  };

  const handleSaveSettings = () => {
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 2500);
  };

  const handleResetSettings = () => {
    setSettings({
      recordingMode: 'record',
      autoAnalyze: true,
      notifications: {
        alerts: true,
        summaries: false,
      },
      retentionDays: 30,
      exportFormat: 'csv',
    });
  };

  const OverviewPage = () => (
    <div className="page-stack">
      <section className="content-section">
        <div className="section-header">
          <div>
            <p className="section-label">Overview</p>
            <h2>Real-time Emotion Detector</h2>
            <p className="section-subtitle">
              Monitor live detections and capture fresh recordings whenever you're ready.
            </p>
          </div>
        </div>
        <EmotionVisualizer emotion={currentEmotion} />
      </section>
      <section className="content-section">
        <div className="section-header">
          <div>
            <p className="section-label">Recorder</p>
            <h2>Capture & Analyze Audio</h2>
            <p className="section-subtitle">
              Use live microphone recordings or upload audio snippets to detect emotional tone.
            </p>
          </div>
        </div>
        <AudioRecorder
          onEmotionDetected={handleEmotionDetected}
          isAnalyzing={isAnalyzing}
          setIsAnalyzing={setIsAnalyzing}
          autoAnalyze={settings.autoAnalyze}
        />
      </section>
    </div>
  );

  const HistoryPage = () => (
    <div className="page-stack">
      <section className="content-section">
        <div className="section-header">
          <div>
            <p className="section-label">History</p>
            <h2>Emotion Timeline</h2>
            <p className="section-subtitle">
              Track detection patterns and review confidence trends across sessions.
            </p>
          </div>
          <div className="history-actions">
            <button className="ghost-button">
              <FontAwesomeIcon icon={faRotateRight} />
              <span>Refresh Feed</span>
            </button>
            <button className="primary-button">
              <FontAwesomeIcon icon={faDownload} />
              <span>Export History</span>
            </button>
          </div>
        </div>

        <div className="history-overview">
          <div className="stat-card">
            <p>Total Analyses</p>
            <h3>{emotionStats.total}</h3>
            <small>
              {emotionStats.lastTimestamp
                ? `Last run ${new Date(emotionStats.lastTimestamp).toLocaleTimeString()}`
                : 'Awaiting first recording'}
            </small>
          </div>
          <div className="stat-card">
            <p>Top Emotion</p>
            <h3>{emotionStats.topEmotion || '—'}</h3>
            <small>Most frequently detected</small>
          </div>
          <div className="stat-card">
            <p>Avg. Confidence</p>
            <h3>{emotionStats.avgConfidence}%</h3>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{ width: `${emotionStats.avgConfidence}%` }}
              />
            </div>
          </div>
        </div>

        {emotionStats.distribution.length > 0 && (
          <div className="distribution-card">
            <div className="distribution-header">
              <h4>Emotion Distribution</h4>
              <small>Share of all detections</small>
            </div>
            <div className="distribution-list">
              {emotionStats.distribution.map(item => (
                <div className="distribution-row" key={item.emotion}>
                  <span className="distribution-label">
                    {item.emotion.toUpperCase()}
                  </span>
                  <div className="distribution-bar">
                    <div
                      className={`distribution-fill emotion-${item.emotion}`}
                      style={{ width: `${item.percentage}%` }}
                    />
                  </div>
                  <span className="distribution-value">{item.percentage}%</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="content-section">
        <EmotionHistory history={emotionHistory} />
      </section>
    </div>
  );

  const SettingsPage = () => (
    <section className="content-section">
      <div className="section-header">
        <div>
          <p className="section-label">Settings</p>
          <h2>Session Preferences</h2>
          <p className="section-subtitle">
            Fine-tune how the detector captures, analyzes, and retains your sessions.
          </p>
        </div>
      </div>
      <div className="settings-grid">
        <div className="settings-card wide">
          <h3>Recording Workflow</h3>
          <p>Choose the default capture mode for new sessions.</p>
          <div className="chip-group">
            <button
              type="button"
              className={`chip ${settings.recordingMode === 'record' ? 'active' : ''}`}
              onClick={() => handleRecordingModeChange('record')}
            >
              Live Microphone
            </button>
            <button
              type="button"
              className={`chip ${settings.recordingMode === 'upload' ? 'active' : ''}`}
              onClick={() => handleRecordingModeChange('upload')}
            >
              File Upload
            </button>
          </div>
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.autoAnalyze}
              onChange={handleAutoAnalyzeChange}
            />
            <span className="slider" />
            <span className="toggle-label">Auto-analyze immediately after capture</span>
          </label>
        </div>

        <div className="settings-card">
          <h3>Notifications</h3>
          <p>Stay informed about critical emotion changes.</p>
          <label className="toggle compact">
            <input
              type="checkbox"
              checked={settings.notifications.alerts}
              onChange={() => handleToggleChange('alerts')}
            />
            <span className="slider" />
            <span className="toggle-label">Real-time spike alerts</span>
          </label>
          <label className="toggle compact">
            <input
              type="checkbox"
              checked={settings.notifications.summaries}
              onChange={() => handleToggleChange('summaries')}
            />
            <span className="slider" />
            <span className="toggle-label">Daily summary email</span>
          </label>
        </div>

        <div className="settings-card">
          <h3>Data Retention</h3>
          <p>Define how long session history stays available.</p>
          <div className="slider-field">
            <input
              type="range"
              min="7"
              max="90"
              value={settings.retentionDays}
              onChange={(e) => handleRetentionChange(e.target.value)}
            />
            <div className="range-value">{settings.retentionDays} days</div>
          </div>
          <div className="select-field">
            <label htmlFor="export-format">Default export format</label>
            <select
              id="export-format"
              value={settings.exportFormat}
              onChange={(e) => handleExportFormatChange(e.target.value)}
            >
              <option value="csv">CSV spreadsheet</option>
              <option value="json">JSON payload</option>
              <option value="pdf">PDF report</option>
            </select>
          </div>
        </div>
      </div>

      <div className="settings-actions">
        <button className="ghost-button" onClick={handleResetSettings}>
          Reset to defaults
        </button>
        <div className="settings-status">
          {settingsSaved && <span className="status-dot success"></span>}
          {settingsSaved ? 'Preferences saved' : 'Unsaved changes'}
        </div>
        <button className="primary-button" onClick={handleSaveSettings}>
          Save preferences
        </button>
      </div>
    </section>
  );

  return (
    <Router>
      <div className="App">
        <div className="app-shell">
          <header className="top-nav">
            <div className="brand">
              <div className="brand-icon">
                <FontAwesomeIcon icon={faMicrophoneLines} />
              </div>
              <div>
                <h1>Emotion Speech Detector</h1>
              </div>
            </div>
            <div className="nav-actions">
              <div className="user-chip">
                <div className="user-avatar">
                  <FontAwesomeIcon icon={faUserCircle} />
                </div>
                <div>
                  <p>Hannah N. Mckay</p>
                  <small>mckayhannah604@gmail.com</small>
                </div>
              </div>
            </div>
          </header>

          <div className="app-body">
            <aside className="sidebar">
              <nav className="menu">
                {navItems.map(({ path, label, icon, end }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={end}
                    className={({ isActive }) =>
                      `menu-item ${isActive ? 'active' : ''}`
                    }
                  >
                    <span className="menu-icon">
                      <FontAwesomeIcon icon={icon} />
                    </span>
                    <span>{label}</span>
                  </NavLink>
                ))}
              </nav>

              <div className="sidebar-card">
                <p className="sidebar-card-title">Current Emotion</p>
                {currentEmotion ? (
                  <div className="sidebar-emotion">
                    <span>{currentEmotion.emotion}</span>
                    <small>{Math.round(currentEmotion.confidence * 100)}% confidence</small>
                  </div>
                ) : (
                  <p className="sidebar-placeholder">No readings yet</p>
                )}
              </div>
            </aside>

            <main className="content-area">
              <Routes>
                <Route path="/" element={<OverviewPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Routes>
            </main>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;

