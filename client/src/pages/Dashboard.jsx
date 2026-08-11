import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, formatDate } from '../api';
import { emotionInfo } from '../utils/moods';
import { Card, PageHeader, Spinner } from '../components/ui';
import { useAuth } from '../context/AuthContext';

function Greeting() {
  const hour = new Date().getHours();
  if (hour < 5) return 'Watching over the night shift';
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function TrendChart({ points, color, label }) {
  if (!points || points.length === 0) {
    return <p className="empty-inline">No data this week yet.</p>;
  }
  const values = points.map((p) => p.value);
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const height = 120;

  return (
    <div className="trend">
      <div className="trend-bars">
        {points.map((p, i) => {
          const h = Math.max(8, ((p.value - min) / range) * height + 8);
          return (
            <div key={i} className="trend-col" title={p.label}>
              <div className="trend-bar" style={{ height: `${h}px`, background: color }}>
                <span className="trend-value">{p.value}</span>
              </div>
              <span className="trend-day">{p.day}</span>
            </div>
          );
        })}
      </div>
      <div className="trend-label">{label}</div>
    </div>
  );
}

function ChartSection({ title, subtitle, points, color, fallback, to }) {
  return (
    <Card className="chart-card">
      <div className="chart-head">
        <h3 className="card-title">{title}</h3>
        {to && <Link to={to} className="link">View all →</Link>}
      </div>
      {points?.length ? <TrendChart points={points} color={color} label={subtitle} /> : fallback}
    </Card>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/dashboard/summary')
      .then((res) => setData(res.summary))
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="banner error">{error}</p>;
  if (!data) return <Spinner label="Loading your wellbeing summary…" />;

  const mood = data.latestMood ? emotionInfo(data.latestMood.emotion) : null;
  const vital = data.latestVital;
  const moodTrend = (data.moodTrend || []).map((m) => ({
    value: EMOTION_INDEX[m.emotion] ?? 3,
    label: m.emotion,
    day: dayLabel(m.timestamp),
  }));
  const vitalsTrend = (data.vitalsTrend || []).map((v) => ({
    value: v.heartRate,
    label: `${v.heartRate} bpm`,
    day: dayLabel(v.timestamp),
  }));

  return (
    <div className="page">
      <PageHeader title={`${Greeting()}, ${user?.name || 'astronaut'}`} subtitle="Here is how your mission is going today." />
      <div className="stat-grid">
        <Card className="stat-card">
          <div className="stat-label">Current mood</div>
          <div className="stat-value">{mood ? `${mood.emoji} ${mood.label}` : '—'}</div>
          <div className="stat-sub">{data.latestMood ? formatDate(data.latestMood.timestamp) : 'No mood logged yet'}</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Journal entries</div>
          <div className="stat-value">{data.journalCount}</div>
          <div className="stat-sub">thoughts captured</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Exercise streak</div>
          <div className="stat-value">{data.exerciseStreak} {data.exerciseStreak === 1 ? 'day' : 'days'}</div>
          <div className="stat-sub">keep the momentum</div>
        </Card>
        <Card className="stat-card">
          <div className="stat-label">Stress relief sessions</div>
          <div className="stat-value">{data.totalStressReliefSessions}</div>
          <div className="stat-sub">moments of calm</div>
        </Card>
      </div>

      {vital && (
        <Card className="vitals-card">
          <h3 className="card-title">Latest vitals</h3>
          <div className="vitals-row">
            <div>
              <div className="stat-label">Heart rate</div>
              <div className="stat-value">{vital.heartRate} bpm</div>
            </div>
            <div>
              <div className="stat-label">Sleep</div>
              <div className="stat-value">{vital.sleepHours} hrs</div>
            </div>
            <div>
              <div className="stat-label">Stress level</div>
              <div className="stat-value">{vital.stressLevel} / 10</div>
            </div>
            <div className="vitals-date">{formatDate(vital.timestamp)}</div>
          </div>
        </Card>
      )}

      <div className="chart-grid">
        <ChartSection
          title="Mood trend"
          subtitle="Last 14 days"
          points={moodTrend}
          color="linear-gradient(180deg, #a78bfa, #7c3aed)"
          fallback={<p className="empty-inline">Log your first mood to see a trend.</p>}
          to="/mood"
        />
        <ChartSection
          title="Heart rate trend"
          subtitle="Last 14 days"
          points={vitalsTrend}
          color="linear-gradient(180deg, #f472b6, #db2777)"
          fallback={<p className="empty-inline">Add vitals to see your heart rate trend.</p>}
          to="/vitals"
        />
      </div>

      <div className="quick-actions">
        <Link to="/chat" className="btn primary">Chat with Maitri</Link>
        <Link to="/mood" className="btn">Log today&apos;s mood</Link>
        <Link to="/stress-relief" className="btn">Start a calm session</Link>
        <Link to="/journal" className="btn">Write a journal entry</Link>
      </div>
    </div>
  );
}

const EMOTION_INDEX = { happy: 5, calm: 4, neutral: 3, anxious: 2, stressed: 1, sad: 0 };

function dayLabel(iso) {
  return new Date(iso).toLocaleDateString(undefined, { weekday: 'short' });
}
