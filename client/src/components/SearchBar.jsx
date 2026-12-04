import { useEffect, useState } from 'react';

export default function SearchBar({ onSearch, delay = 300, placeholder = 'Search by title or author...' }) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      onSearch(query.trim());
    }, delay);

    return () => clearTimeout(timer);
  }, [query, delay, onSearch]);

  return (
    <div style={{ flex: '1 1 260px' }}>
      <label htmlFor="book-search" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
        Search Catalog
      </label>
      <input
        id="book-search"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        style={{ width: '100%', padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
      />
    </div>
  );
}
