import { useEffect, useRef, useState } from 'react';
import { api, formatDateTime } from '../api';
import { Card, PageHeader, Spinner } from '../components/ui';

export default function Chat() {
  const [messages, setMessages] = useState(null);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    api
      .get('/chat/history')
      .then((res) => setMessages(res.messages))
      .catch((err) => setError(err.message));
  }, []);

  useEffect(() => {
    if (messages) scrollToBottom();
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    setError('');
    setSending(true);
    setMessages((prev) => [
      ...(prev || []),
      { _id: `temp-user-${Date.now()}`, sender: 'user', message: text, timestamp: new Date().toISOString() },
    ]);
    try {
      const res = await api.post('/chat', { message: text });
      setMessages((prev) => [
        ...prev,
        { _id: res.aiMessage._id, sender: 'ai', message: res.aiMessage.message, timestamp: res.aiMessage.timestamp },
      ]);
    } catch (err) {
      setError(err.message);
      setMessages((prev) => prev.filter((m) => !m._id.startsWith('temp-user-')));
      setInput(text);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="page chat-page">
      <PageHeader title="Chat with Maitri" subtitle="Your calm, empathetic AI companion. Talk to me anytime." />
      <Card className="chat-card">
        {error && <p className="banner error">{error}</p>}
        <div className="chat-window">
          {!messages ? (
            <Spinner label="Loading conversation…" />
          ) : messages.length === 0 ? (
            <div className="chat-empty">
              <span className="brand-mark large">✦</span>
              <p>I&apos;m Maitri. How are you feeling today?</p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m._id} className={`chat-bubble ${m.sender}`}>
                <div className="bubble-text">{m.message}</div>
                <div className="bubble-meta">{formatDateTime(m.timestamp)}</div>
              </div>
            ))
          )}
          {sending && <div className="chat-typing">Maitri is thinking…</div>}
          <div ref={bottomRef} />
        </div>
        <form onSubmit={handleSend} className="chat-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Share how you're feeling…"
            maxLength={4000}
            disabled={sending}
          />
          <button type="submit" className="btn primary" disabled={sending || !input.trim()}>
            Send
          </button>
        </form>
      </Card>
    </div>
  );
}
