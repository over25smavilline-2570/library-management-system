import { Link } from 'react-router-dom';

export default function BookCard({ book }) {
  const genreName = book.genre?.name ?? 'Uncategorized';
  const available = typeof book.copiesAvail === 'number' ? book.copiesAvail : book.copiesTotal;

  return (
    <article
      style={{
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        padding: '1rem',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '0.75rem',
        backgroundColor: '#fff',
      }}
    >
      <div>
        <span
          style={{
            display: 'inline-block',
            fontSize: '0.75rem',
            padding: '0.15rem 0.5rem',
            borderRadius: '999px',
            backgroundColor: '#f1f5f9',
            color: '#334155',
            marginBottom: '0.5rem',
          }}
        >
          {genreName}
        </span>
        <h2 style={{ margin: '0 0 0.25rem', fontSize: '1.1rem' }}>
          <Link to={`/books/${book.id}`} style={{ textDecoration: 'none', color: '#0f172a' }}>
            {book.title}
          </Link>
        </h2>
        <p style={{ margin: 0, color: '#475569', fontSize: '0.9rem' }}>by {book.author}</p>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '0.85rem',
          color: '#64748b',
          borderTop: '1px solid #f1f5f9',
          paddingTop: '0.5rem',
        }}
      >
        <span>{available ?? 0} available</span>
        <Link to={`/books/${book.id}`} style={{ color: '#2563eb', fontWeight: 500, textDecoration: 'none' }}>
          Details →
        </Link>
      </div>
    </article>
  );
}
