import { useEffect, useState } from 'react';
import { api, formatDateTime } from '../api';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

export default function Vitals() {
  const [vitals, setVitals] = useState(null);
  const [form, setForm] = useState({ heartRate: '', sleepHours: '', stressLevel: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get('/vitals')
      .then((res) => setVitals(res.vitals))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/vitals', {
        heartRate: Number(form.heartRate),
        sleepHours: Number(form.sleepHours),
        stressLevel: Number(form.stressLevel),
      });
      setForm({ heartRate: '', sleepHours: '', stressLevel: '' });
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Vitals" subtitle="Track your heart rate, sleep, and stress to keep your body mission-ready." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <div className="two-col">
        <Card title="Log vitals">
          <form onSubmit={handleSubmit} className="form">
            <label>
              Heart rate (bpm)
              <input
                type="number"
                min={20}
                max={250}
                required
                value={form.heartRate}
                onChange={handleChange('heartRate')}
                placeholder="e.g. 72"
              />
            </label>
            <label>
              Sleep last night (hours)
              <input
                type="number"
                min={0}
                max={24}
                step="0.5"
                required
                value={form.sleepHours}
                onChange={handleChange('sleepHours')}
                placeholder="e.g. 7.5"
              />
            </label>
            <label>
              Stress level (1–10)
              <input
                type="number"
                min={1}
                max={10}
                required
                value={form.stressLevel}
                onChange={handleChange('stressLevel')}
                placeholder="e.g. 4"
              />
            </label>
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save vitals'}
            </button>
          </form>
        </Card>

        <Card title="Recent readings">
          {!vitals ? (
            <Spinner />
          ) : vitals.length === 0 ? (
            <p className="empty">No readings yet. Log your first vitals to get started.</p>
          ) : (
            <ul className="list">
              {vitals.map((v) => (
                <li key={v._id} className="list-item">
                  <div className="list-main">
                    <span className="list-emoji">♥</span>
                    <div>
                      <div className="list-title">{v.heartRate} bpm</div>
                      <div className="list-sub">
                        Sleep {v.sleepHours} hrs · Stress {v.stressLevel}/10
                      </div>
                    </div>
                  </div>
                  <div className="list-meta">{formatDateTime(v.timestamp)}</div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
