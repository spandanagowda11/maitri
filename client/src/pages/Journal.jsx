import { useEffect, useState } from 'react';
import { api, formatDateTime } from '../api';
import { EMOTIONS, emotionInfo } from '../utils/moods';
import { Card, ErrorBanner, PageHeader, Spinner } from '../components/ui';

const EMPTY_FORM = { title: '', content: '', moodTag: '' };

export default function Journal() {
  const [entries, setEntries] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    api
      .get('/journal')
      .then((res) => setEntries(res.entries))
      .catch((err) => setError(err.message));
  };

  useEffect(load, []);

  const handleChange = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const startEdit = (entry) => {
    setEditingId(entry._id);
    setForm({ title: entry.title, content: entry.content, moodTag: entry.moodTag || '' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (editingId) {
        await api.put(`/journal/${editingId}`, form);
      } else {
        await api.post('/journal', form);
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this journal entry?')) return;
    try {
      await api.delete(`/journal/${id}`);
      if (editingId === id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
      load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Journal" subtitle="Put your thoughts into words. No one is looking — this space is yours." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />

      <div className="two-col">
        <Card title={editingId ? 'Edit entry' : 'New entry'}>
          <form onSubmit={handleSubmit} className="form">
            <label>
              Title
              <input
                type="text"
                required
                maxLength={120}
                value={form.title}
                onChange={handleChange('title')}
                placeholder="A thought from orbit…"
              />
            </label>
            <label>
              Mood tag (optional)
              <select value={form.moodTag} onChange={handleChange('moodTag')}>
                <option value="">None</option>
                {EMOTIONS.map((e) => (
                  <option key={e.value} value={e.value}>
                    {e.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Entry
              <textarea
                required
                rows={8}
                maxLength={10000}
                value={form.content}
                onChange={handleChange('content')}
                placeholder="Write freely…"
              />
            </label>
            <div className="form-row">
              <button type="submit" className="btn primary" disabled={submitting}>
                {submitting ? 'Saving…' : editingId ? 'Save changes' : 'Save entry'}
              </button>
              {editingId && (
                <button type="button" className="btn" onClick={() => { setEditingId(null); setForm(EMPTY_FORM); }}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </Card>

        <Card title="Your entries">
          {!entries ? (
            <Spinner />
          ) : entries.length === 0 ? (
            <p className="empty">No entries yet. Your thoughts will appear here.</p>
          ) : (
            <ul className="list">
              {entries.map((en) => {
                const info = emotionInfo(en.moodTag);
                return (
                  <li key={en._id} className="list-item">
                    <div className="list-main">
                      <span className="list-emoji">{en.moodTag ? info.emoji : '✎'}</span>
                      <div>
                        <div className="list-title">{en.title}</div>
                        <div className="list-sub">{en.content.slice(0, 120)}{en.content.length > 120 ? '…' : ''}</div>
                      </div>
                    </div>
                    <div className="list-meta">
                      <span>{formatDateTime(en.timestamp)}</span>
                      <div className="row-actions">
                        <button className="text-btn" onClick={() => startEdit(en)}>Edit</button>
                        <button className="text-btn danger" onClick={() => handleDelete(en._id)}>Delete</button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
