import { useEffect, useState } from 'react';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const DEFAULT_SPACES = [
  { id: 'quiet-study-pod-1', name: 'Quiet Study Pod A' },
  { id: 'group-room-101', name: 'Collaborative Room 101' },
  { id: 'media-lab-2', name: 'Media & Research Lab 2' },
];

export default function SpaceBookingPage() {
  const { items: readingList, removeBook, clearList } = useReadingList();

  const [spaces, setSpaces] = useState(DEFAULT_SPACES);
  const [space, setSpace] = useState(DEFAULT_SPACES[0].id);
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;

    async function loadSpaces() {
      try {
        const res = await fetch(`${API_URL}/spaces`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data) && data.length > 0) {
          setSpaces(data);
          setSpace(String(data[0].id));
        }
      } catch {
        // Keep fallback spaces if /spaces endpoint is not present
      }
    }

    loadSpaces();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setSuccess('');

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_URL}/bookings`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          spaceId: space,
          date,
          startTime,
          endTime,
          bookIds: readingList.map((b) => b.id),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const message = Array.isArray(data?.message)
          ? data.message.join(', ')
          : data?.message || `Booking request failed (${res.status}).`;
        throw new Error(message);
      }

      setSuccess('Booking submitted successfully.');
      setDate('');
      setStartTime('');
      setEndTime('');
    } catch (err) {
      setError(err.message || 'Unable to submit booking.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main style={{ maxWidth: '720px', margin: '2rem auto', padding: '0 1rem' }}>
      <h1>Book a Library Space</h1>
      <p style={{ color: '#475569' }}>Select a space, date, and time window for your session.</p>

      {error && (
        <div
          role="alert"
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            border: '1px solid #fecaca',
          }}
        >
          {error}
        </div>
      )}

      {success && (
        <div
          role="status"
          style={{
            padding: '0.75rem 1rem',
            marginBottom: '1rem',
            borderRadius: '6px',
            backgroundColor: '#f0fdf4',
            color: '#166534',
            border: '1px solid #bbf7d0',
          }}
        >
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <label htmlFor="space-select" style={{ display: 'block', marginBottom: '0.25rem' }}>
            Space
          </label>
          <select
            id="space-select"
            value={space}
            onChange={(e) => setSpace(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            {spaces.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="booking-date" style={{ display: 'block', marginBottom: '0.25rem' }}>
            Date
          </label>
          <input
            id="booking-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div>
            <label htmlFor="start-time" style={{ display: 'block', marginBottom: '0.25rem' }}>
              Start Time
            </label>
            <input
              id="start-time"
              type="time"
              required
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>

          <div>
            <label htmlFor="end-time" style={{ display: 'block', marginBottom: '0.25rem' }}>
              End Time
            </label>
            <input
              id="end-time"
              type="time"
              required
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: '0.6rem 1rem',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#2563eb',
            color: '#fff',
            fontWeight: 600,
            cursor: submitting ? 'not-allowed' : 'pointer',
          }}
        >
          {submitting ? 'Submitting...' : 'Submit Booking'}
        </button>
      </form>

      <section style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid #e2e8f0' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Reading List ({readingList.length})</h2>
          {readingList.length > 0 && (
            <button type="button" onClick={clearList} style={{ fontSize: '0.85rem', cursor: 'pointer' }}>
              Clear List
            </button>
          )}
        </div>

        {readingList.length === 0 ? (
          <p style={{ color: '#64748b' }}>No books added to your reading list yet.</p>
        ) : (
          <ul style={{ paddingLeft: '1.25rem' }}>
            {readingList.map((book) => (
              <li key={book.id} style={{ marginBottom: '0.5rem' }}>
                <strong>{book.title}</strong> — {book.author}{' '}
                <button type="button" onClick={() => removeBook(book.id)} style={{ marginLeft: '0.5rem' }}>
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
