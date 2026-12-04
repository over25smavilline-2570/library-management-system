import { useEffect, useMemo, useState } from 'react';
import BookCard from './BookCard.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      style={{
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '1rem',
        height: '150px',
        backgroundColor: '#f8fafc',
      }}
    />
  );
}

export default function BookGrid({ genreId = '', search = '', sortBy = 'default' }) {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooks() {
      setLoading(true);
      setError('');

      try {
        const params = new URLSearchParams();
        if (genreId) params.set('genreId', genreId);
        if (search) params.set('search', search);

        const queryString = params.toString();
        const url = `${API_URL}/books${queryString ? `?${queryString}` : ''}`;

        const res = await fetch(url, { signal: controller.signal });
        if (!res.ok) {
          throw new Error(`Failed to fetch books (${res.status})`);
        }

        const payload = await res.json();
        const list = Array.isArray(payload) ? payload : Array.isArray(payload?.data) ? payload.data : [];
        setBooks(list);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Unable to load books.');
          setBooks([]);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBooks();
    return () => controller.abort();
  }, [genreId, search]);

  const sortedBooks = useMemo(() => {
    if (sortBy === 'title') {
      return [...books].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === 'author') {
      return [...books].sort((a, b) => a.author.localeCompare(b.author));
    }
    return books;
  }, [books, sortBy]);

  if (loading) {
    return (
      <div
        role="status"
        aria-label="Loading books"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          gap: '1rem',
        }}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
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
    );
  }

  if (sortedBooks.length === 0) {
    return (
      <p style={{ color: '#64748b', padding: '1.5rem 0' }}>
        No books matched your current filter or search.
      </p>
    );
  }

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
        gap: '1rem',
      }}
    >
      {sortedBooks.map((book) => (
        <BookCard key={book.id} book={book} />
      ))}
    </div>
  );
}
