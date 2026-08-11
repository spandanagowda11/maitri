import { useEffect, useRef, useState } from 'react';
import { api, formatDateTime } from '../api';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

const SESSION_TYPES = [
  {
    value: 'breathing',
    label: 'Breathing',
    emoji: '🌬',
    guide: 'Inhale for 4 counts, hold for 4, exhale for 6. Repeat slowly.',
  },
  {
    value: 'meditation',
    label: 'Meditation',
    emoji: '🧘',
    guide: 'Close your eyes, soften your shoulders, and follow your breath.',
  },
  {
    value: 'ambient-sound',
    label: 'Ambient Sound',
    emoji: '🎧',
    guide: 'Let the hum of the ship fade. Focus on a single steady tone.',
  },
];

function BreathingExercise({ onDone }) {
  const [phase, setPhase] = useState('inhale');
  const [count, setCount] = useState(4);
  const timers = useRef([]);

  useEffect(() => {
    const cycle = [
      { phase: 'inhale', seconds: 4 },
      { phase: 'hold', seconds: 4 },
      { phase: 'exhale', seconds: 6 },
    ];
    let i = 0;
    let remaining = cycle[0].seconds;
    setPhase(cycle[0].phase);
    setCount(remaining);

    const interval = setInterval(() => {
      remaining -= 1;
      if (remaining <= 0) {
        i = (i + 1) % cycle.length;
        remaining = cycle[i].seconds;
        setPhase(cycle[i].phase);
      }
      setCount(remaining);
    }, 1000);
    timers.current.push(interval);

    return () => timers.current.forEach(clearInterval);
  }, []);

  const phaseLabel = { inhale: 'Breathe in', hold: 'Hold', exhale: 'Breathe out' };

  return (
    <div className="breathing-wrap">
      <div className={`breath-ring ${phase}`}>
        <div className="breath-count">{count}</div>
      </div>
      <div className="breath-label">{phaseLabel[phase]}</div>
      <button className="btn" onClick={onDone}>End session</button>
    </div>
  );
}

export default function StressRelief() {
  const [sessions, setSessions] = useState(null);
  const [activeType, setActiveType] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const startedAt = useRef(null);

  const load = () => {
    api
      .get('/stress-relief')
      .then((res) => setSessions(res.sessions))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const startSession = (type) => {
    setActiveType(type);
    startedAt.current = Date.now();
  };

  const endSession = async () => {
    const minutes = Math.round(((Date.now() - startedAt.current) / 60000) * 100) / 100;
    setSubmitting(true);
    try {
      await api.post('/stress-relief', { type: activeType, durationMinutes: Math.max(minutes, 0.5), notes: '' });
      setActiveType(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const selected = SESSION_TYPES.find((s) => s.value === activeType);

  return (
    <div className="page">
      <PageHeader title="Stress Relief" subtitle="Take a pause. Your wellbeing comes first, always." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      {activeType ? (
        <Card className="session-card">
          <h3 className="card-title">{selected.emoji} {selected.label} session</h3>
          {activeType === 'breathing' ? (
            <BreathingExercise onDone={endSession} />
          ) : (
            <div className="session-guide">
              <p>{selected.guide}</p>
              <p className="session-timer">Started at {new Date(startedAt.current).toLocaleTimeString()}</p>
              <button className="btn primary" onClick={endSession} disabled={submitting}>
                {submitting ? 'Saving…' : 'End session'}
              </button>
            </div>
          )}
        </Card>
      ) : (
        <div className="session-grid">
          {SESSION_TYPES.map((s) => (
            <Card key={s.value} className="session-card clickable" >
              <button type="button" className="session-btn" onClick={() => startSession(s.value)}>
                <span className="session-emoji">{s.emoji}</span>
                <span className="session-title">{s.label}</span>
                <span className="session-desc">{s.guide}</span>
                <span className="btn small">Start</span>
              </button>
            </Card>
          ))}
        </div>
      )}

      <Card title="Past sessions">
        {!sessions ? (
          <Spinner />
        ) : sessions.length === 0 ? (
          <p className="empty">No sessions yet. Take a moment for yourself.</p>
        ) : (
          <ul className="list">
            {sessions.map((s) => {
              const info = SESSION_TYPES.find((t) => t.value === s.type) || { label: s.type, emoji: '☾' };
              return (
                <li key={s._id} className="list-item">
                  <div className="list-main">
                    <span className="list-emoji">{info.emoji}</span>
                    <div>
                      <div className="list-title">{info.label}</div>
                      <div className="list-sub">{s.durationMinutes} min{s.notes ? ` · ${s.notes}` : ''}</div>
                    </div>
                  </div>
                  <div className="list-meta">{formatDateTime(s.timestamp)}</div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
