import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, ErrorBanner, PageHeader } from '../components/ui';

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);
    try {
      await updateProfile({ name, email });
      setSuccess('Profile updated');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <PageHeader title="Profile" subtitle="Your mission identity." />
      <ErrorBanner message={error} onDismiss={() => setError('')} />
      {success && <p className="banner success">{success}</p>}

      <Card className="narrow-card">
        <form onSubmit={handleSubmit} className="form">
          <label>
            Name
            <input
              type="text"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <label>
            Email
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <div className="form-row">
            <button type="submit" className="btn primary" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save changes'}
            </button>
            <button type="button" className="btn danger-outline" onClick={logout}>
              Sign out
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}
