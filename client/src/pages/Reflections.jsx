import { useEffect, useState } from 'react';
import { api, formatDateTime } from '../api';
import { EMOTIONS, emotionInfo } from '../utils/moods';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

export default function Reflections() {
  const [prompt, setPrompt] = useState(null);
  const [reflections, setReflections] = useState(null);
  const [form, setForm] = useState({ response: '', moodBefore: '', moodAfter: '', isPrivate: true });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get('/reflections')
      .then((res) => setReflections(res.reflections))
      .catch((err) => setError(err.message));
  };

  const loadPrompt = (random = false) => {
    api
      .get(`/reflections/prompt${random ? '?random=true' : ''}`)
      .then((res) => setPrompt(res.prompt))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    loadPrompt();
    load();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/reflections', { ...form, prompt });
      setForm({ response: '', moodBefore: '', moodAfter: '', isPrivate: true });
      loadPrompt();
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Reflections" subtitle="Deep, guided moments of self-awareness." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <Card title="Today&apos;s reflection prompt">
        {!prompt ? (
          <Spinner />
        ) : (
          <>
            <p className="reflection-prompt">“{prompt}”</p>
            <button type="button" className="text-btn" onClick={() => loadPrompt(true)}>Another prompt</button>
            <form onSubmit={handleSubmit} className="form">
              <div className="form-row">
                <label>
                  Mood before
                  <select value={form.moodBefore} onChange={(e) => setForm({ ...form, moodBefore: e.target.value })}>
                    <option value="">Not sure</option>
                    {EMOTIONS.map((e) => (
                      <option key={e.value} value={e.value}>{e.label}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Mood after
                  <select value={form.moodAfter} onChange={(e) => setForm({ ...form, moodAfter: e.target.value })}>
                    <option value="">Not sure</option>
                    {EMOTIONS.map((e) => (
                      <option key={e.value} value={e.value}>{e.label}</option>
                    ))}
                  </select>
                </label>
              </div>
              <label>
                Your response
                <textarea
                  required
                  rows={6}
                  maxLength={10000}
                  value={form.response}
                  onChange={(e) => setForm({ ...form, response: e.target.value })}
                  placeholder="Take your time. Write what comes to mind…"
                />
              </label>
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={form.isPrivate}
                  onChange={(e) => setForm({ ...form, isPrivate: e.target.checked })}
                />
                Keep this reflection private
              </label>
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Saving…' : 'Save reflection'}
              </button>
            </form>
          </>
        )}
      </Card>

      <Card title="Your reflections">
        {!reflections ? (
          <Spinner />
        ) : reflections.length === 0 ? (
          <p className="empty">No reflections yet. Take a moment with the prompt above.</p>
        ) : (
          <ul className="list">
            {reflections.map((r) => {
              const before = emotionInfo(r.moodBefore);
              const after = emotionInfo(r.moodAfter);
              return (
                <li key={r._id} className="list-item block">
                  <div className="list-title">“{r.prompt}”</div>
                  <div className="list-sub reflection-text">{r.response}</div>
                  <div className="list-meta">
                    {r.moodBefore && <span className="tag">{before.emoji} {before.label} → {after.emoji} {after.label}</span>}
                    {r.isPrivate && <span className="tag">Private</span>}
                    <span>{formatDateTime(r.timestamp)}</span>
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
