import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function BookDetail() {
  const { id } = useParams();
  const { items, addBook, removeBook } = useReadingList();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBook() {
      setLoading(true);
      setError('');

      try {
        const res = await fetch(`${API_URL}/books/${id}`, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(res.status === 404 ? 'Book not found.' : `Failed to load book (${res.status})`);
        }
        const data = await res.json();
        setBook(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load book details.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBook();
    return () => controller.abort();
  }, [id]);

  const isSaved = book ? items.some((entry) => String(entry.id) === String(book.id)) : false;

  return (
    <main style={{ maxWidth: '800px', margin: '0 auto', padding: '2rem 1rem' }}>
      <p style={{ marginBottom: '1.25rem' }}>
        <Link to="/" style={{ color: '#2563eb', textDecoration: 'none' }}>
          ← Back to Catalog
        </Link>
      </p>

      {loading && <p>Loading book details...</p>}

      {!loading && error && (
        <div
          role="alert"
          style={{
            padding: '1rem',
            borderRadius: '8px',
            backgroundColor: '#fef2f2',
            color: '#991b1b',
            border: '1px solid #fecaca',
          }}
        >
          {error}
        </div>
      )}

      {!loading && !error && book && (
        <article
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '1.5rem',
            backgroundColor: '#fff',
          }}
        >
          <span
            style={{
              display: 'inline-block',
              fontSize: '0.8rem',
              padding: '0.2rem 0.6rem',
              borderRadius: '999px',
              backgroundColor: '#f1f5f9',
              color: '#334155',
              marginBottom: '0.75rem',
            }}
          >
            {book.genre?.name ?? 'Uncategorized'}
          </span>

          <h1 style={{ margin: '0 0 0.5rem' }}>{book.title}</h1>
          <p style={{ margin: '0 0 1.25rem', color: '#475569', fontSize: '1.05rem' }}>by {book.author}</p>

          <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem', margin: 0 }}>
            <div>
              <dt style={{ fontSize: '0.8rem', color: '#64748b' }}>ISBN</dt>
              <dd style={{ margin: '0.2rem 0 0', fontWeight: 500 }}>{book.isbn}</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: '#64748b' }}>Published Year</dt>
              <dd style={{ margin: '0.2rem 0 0', fontWeight: 500 }}>{book.publishedYear}</dd>
            </div>
            <div>
              <dt style={{ fontSize: '0.8rem', color: '#64748b' }}>Available Copies</dt>
              <dd style={{ margin: '0.2rem 0 0', fontWeight: 500 }}>
                {book.copiesAvail} / {book.copiesTotal}
              </dd>
            </div>
          </dl>

          <div style={{ marginTop: '1.5rem' }}>
            {isSaved ? (
              <button
                type="button"
                onClick={() => removeBook(book.id)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  backgroundColor: '#f8fafc',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Remove from Reading List
              </button>
            ) : (
              <button
                type="button"
                onClick={() => addBook(book)}
                style={{
                  padding: '0.55rem 1rem',
                  borderRadius: '6px',
                  border: 'none',
                  backgroundColor: '#2563eb',
                  color: '#fff',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Add to Reading List
              </button>
            )}
          </div>
        </article>
      )}
    </main>
  );
}
