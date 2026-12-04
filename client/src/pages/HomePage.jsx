import { useCallback, useEffect, useState } from 'react';
import BookGrid from '../components/BookGrid.jsx';
import SearchBar from '../components/SearchBar.jsx';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function HomePage() {
  const [genres, setGenres] = useState([]);
  const [genreId, setGenreId] = useState('');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('default');

  useEffect(() => {
    let active = true;

    async function loadGenres() {
      try {
        const res = await fetch(`${API_URL}/genres`);
        if (!res.ok) return;
        const data = await res.json();
        if (active && Array.isArray(data)) {
          setGenres(data);
        }
      } catch {
        // Genre dropdown stays usable with "All Genres" if request fails
      }
    }

    loadGenres();
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = useCallback((value) => {
    setSearch(value);
  }, []);

  return (
    <main style={{ maxWidth: '1080px', margin: '0 auto', padding: '2rem 1rem' }}>
      <header style={{ marginBottom: '1.5rem' }}>
        <h1 style={{ margin: '0 0 0.25rem' }}>Library Catalog</h1>
        <p style={{ margin: 0, color: '#475569' }}>Browse books by genre or search by title and author.</p>
      </header>

      <section
        aria-label="Catalog filters"
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          alignItems: 'flex-end',
          marginBottom: '1.5rem',
        }}
      >
        <SearchBar onSearch={handleSearch} />

        <div>
          <label htmlFor="genre-filter" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
            Genre
          </label>
          <select
            id="genre-filter"
            value={genreId}
            onChange={(e) => setGenreId(e.target.value)}
            style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="">All Genres</option>
            {genres.map((genre) => (
              <option key={genre.id} value={genre.id}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sort-books" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
            Sort By
          </label>
          <select
            id="sort-books"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{ padding: '0.5rem 0.75rem', borderRadius: '6px', border: '1px solid #cbd5e1' }}
          >
            <option value="default">Default</option>
            <option value="title">Title (A–Z)</option>
            <option value="author">Author (A–Z)</option>
          </select>
        </div>
      </section>

      <BookGrid genreId={genreId} search={search} sortBy={sortBy} />
    </main>
  );
}
