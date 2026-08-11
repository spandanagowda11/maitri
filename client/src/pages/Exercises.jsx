import { useEffect, useState } from 'react';
import { api, formatDateTime } from '../api';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

const CATEGORIES = [
  { value: '', label: 'All categories' },
  { value: 'cardio', label: 'Cardio' },
  { value: 'strength', label: 'Strength' },
  { value: 'flexibility', label: 'Flexibility' },
  { value: 'zero-gravity-mobility', label: 'Zero-G Mobility' },
];

const DIFFICULTIES = [
  { value: '', label: 'Any difficulty' },
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
];

export default function Exercises() {
  const [programs, setPrograms] = useState(null);
  const [logs, setLogs] = useState(null);
  const [category, setCategory] = useState('');
  const [difficulty, setDifficulty] = useState('');
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({ durationMinutes: '', completed: true, notes: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadAll = () => {
    const q = new URLSearchParams();
    if (category) q.set('category', category);
    if (difficulty) q.set('difficulty', difficulty);
    api
      .get(`/exercises?${q}`)
      .then((res) => setPrograms(res.programs))
      .catch((err) => setError(err.message));
    api
      .get('/exercise-logs')
      .then((res) => setLogs(res.logs))
      .catch(() => {});
  };

  useEffect(loadAll, [category, difficulty]);

  const openProgram = (p) => {
    setSelected(p);
    setForm({ durationMinutes: String(p.durationMinutes), completed: true, notes: '' });
  };

  const handleLog = async (e) => {
    e.preventDefault();
    if (!selected) return;
    setError('');
    setSubmitting(true);
    try {
      await api.post('/exercise-logs', {
        programId: selected._id,
        durationMinutes: Number(form.durationMinutes),
        completed: form.completed,
        notes: form.notes,
      });
      setSelected(null);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Exercises" subtitle="Mission-ready fitness programs designed for life in space." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <div className="filters">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
          {DIFFICULTIES.map((d) => (
            <option key={d.value} value={d.value}>{d.label}</option>
          ))}
        </select>
      </div>

      <div className="two-col">
        <Card title="Programs">
          {!programs ? (
            <Spinner />
          ) : programs.length === 0 ? (
            <p className="empty">No programs match these filters.</p>
          ) : (
            <ul className="list">
              {programs.map((p) => (
                <li key={p._id} className="list-item clickable" onClick={() => openProgram(p)}>
                  <div className="list-main">
                    <span className="list-emoji">⟳</span>
                    <div>
                      <div className="list-title">{p.name}</div>
                      <div className="list-sub">
                        {p.category.replace('-', ' ')} · {p.difficulty} · {p.durationMinutes} min
                      </div>
                    </div>
                  </div>
                  <span className="tag">View</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {selected ? (
          <Card title={`Log: ${selected.name}`}>
            <p className="program-desc">{selected.description}</p>
            <form onSubmit={handleLog} className="form">
              <label>
                Duration (minutes)
                <input
                  type="number"
                  min={1}
                  max={300}
                  required
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.completed}
                  onChange={(e) => setForm({ ...form, completed: e.target.checked })}
                />
                Completed
              </label>
              <label>
                Notes (optional)
                <textarea
                  rows={3}
                  maxLength={500}
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                />
              </label>
              <div className="form-row">
                <button type="submit" className="btn primary" disabled={submitting}>
                  {submitting ? 'Saving…' : 'Log session'}
                </button>
                <button type="button" className="btn" onClick={() => setSelected(null)}>Close</button>
              </div>
            </form>
          </Card>
        ) : (
          <Card title="Your activity log">
            {!logs ? (
              <Spinner />
            ) : logs.length === 0 ? (
              <p className="empty">No sessions logged yet. Pick a program to get moving.</p>
            ) : (
              <ul className="list">
                {logs.map((l) => (
                  <li key={l._id} className="list-item">
                    <div className="list-main">
                      <span className="list-emoji">{l.completed ? '✓' : '○'}</span>
                      <div>
                        <div className="list-title">{l.programName}</div>
                        <div className="list-sub">{l.durationMinutes} min{l.notes ? ` · ${l.notes}` : ''}</div>
                      </div>
                    </div>
                    <div className="list-meta">{formatDateTime(l.timestamp)}</div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
