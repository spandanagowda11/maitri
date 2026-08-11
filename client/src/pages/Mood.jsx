import { useEffect, useRef, useState } from 'react';
import { api, formatDateTime } from '../api';
import { EMOTIONS, emotionInfo } from '../utils/moods';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

export default function Mood() {
  const [moods, setMoods] = useState(null);
  const [selected, setSelected] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [camOn, setCamOn] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [camError, setCamError] = useState('');
  const [webcamResult, setWebcamResult] = useState(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const load = () => {
    api
      .get('/mood')
      .then((res) => setMoods(res.moods))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const startCamera = async () => {
    setCamError('');
    setWebcamResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCamOn(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch (err) {
      setCamError('Camera unavailable or permission denied. You can still log your mood manually.');
    }
  };

  const stopCamera = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCamOn(false);
  };

  const handleAnalyze = async () => {
    const video = videoRef.current;
    if (!video || analyzing) return;
    setCamError('');
    setWebcamResult(null);
    setAnalyzing(true);
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    canvas.getContext('2d').drawImage(video, 0, 0, canvas.width, canvas.height);
    const image = canvas.toDataURL('image/jpeg', 0.8);
    try {
      const res = await api.post('/mood/webcam', { image });
      stopCamera();
      setWebcamResult(res.mood);
      load();
    } catch (err) {
      setCamError(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setSubmitting(true);
    try {
      await api.post('/mood', { emotion: selected, note, source: 'self-report' });
      setSelected('');
      setNote('');
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Mood Tracker" subtitle="Check in with how you are feeling. This helps Maitri support you better." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <Card title="How are you feeling right now?">
        <form onSubmit={handleSubmit}>
          <div className="emotion-grid">
            {EMOTIONS.map((e) => (
              <button
                key={e.value}
                type="button"
                className={`emotion-btn${selected === e.value ? ' selected' : ''}`}
                onClick={() => setSelected(e.value)}
              >
                <span className="emotion-emoji">{e.emoji}</span>
                <span>{e.label}</span>
              </button>
            ))}
          </div>
          <textarea
            className="input-area"
            rows={2}
            maxLength={500}
            placeholder="Optional note — what's on your mind?"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <button type="submit" className="btn primary" disabled={!selected || submitting}>
            {submitting ? 'Logging…' : 'Log mood'}
          </button>
        </form>
      </Card>

      <Card title="Webcam check-in">
        <p className="card-sub">Not sure how you feel? Let Maitri read your expression from the camera.</p>
        {camError && <p className="banner error">{camError}</p>}
        {webcamResult && (
          <p className="banner success">
            Logged as {emotionInfo(webcamResult.emotion).emoji} {emotionInfo(webcamResult.emotion).label}
            {webcamResult.note ? ` — ${webcamResult.note}` : ''}
          </p>
        )}
        {camOn ? (
          <div className="webcam-box">
            <video ref={videoRef} className="webcam-video" playsInline muted autoPlay />
            <div className="webcam-actions">
              <button type="button" className="btn primary" onClick={handleAnalyze} disabled={analyzing}>
                {analyzing ? 'Analyzing…' : 'Capture & analyze'}
              </button>
              <button type="button" className="btn" onClick={stopCamera} disabled={analyzing}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button type="button" className="btn" onClick={startCamera} disabled={analyzing}>
            📷 Start camera
          </button>
        )}
      </Card>

      <Card title="History">
        {!moods ? (
          <Spinner />
        ) : moods.length === 0 ? (
          <p className="empty">No moods logged yet. Your check-ins will appear here.</p>
        ) : (
          <ul className="list">
            {moods.map((m) => {
              const info = emotionInfo(m.emotion);
              return (
                <li key={m._id} className="list-item">
                  <div className="list-main">
                    <span className="list-emoji">{info.emoji}</span>
                    <div>
                      <div className="list-title">{info.label}</div>
                      {m.note && <div className="list-sub">{m.note}</div>}
                    </div>
                  </div>
                  <div className="list-meta">
                    <span className="tag">{m.source === 'webcam' ? 'Webcam' : 'Self-report'}</span>
                    <span>{formatDateTime(m.timestamp)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
