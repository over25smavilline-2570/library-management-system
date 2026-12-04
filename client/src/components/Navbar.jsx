import { Link, useNavigate } from 'react-router-dom';
import { useReadingList } from '../context/ReadingListContext.jsx';

export default function Navbar() {
  const { count } = useReadingList();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  function handleLogout() {
    localStorage.removeItem('token');
    navigate('/login');
  }

  return (
    <nav
      aria-label="Primary navigation"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: '1rem',
        padding: '0.85rem 1.25rem',
        borderBottom: '1px solid #e2e8f0',
        backgroundColor: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
        <Link to="/" style={{ fontWeight: 700, textDecoration: 'none', color: '#0f172a' }}>
          Library Catalog
        </Link>
        <Link to="/bookings" style={{ textDecoration: 'none', color: '#334155' }}>
          Space Booking
        </Link>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
        <span
          data-testid="reading-list-count"
          style={{
            fontSize: '0.875rem',
            fontWeight: 600,
            padding: '0.25rem 0.65rem',
            borderRadius: '999px',
            backgroundColor: '#eff6ff',
            color: '#1d4ed8',
          }}
        >
          Reading List: {count}
        </span>

        {token ? (
          <button
            type="button"
            onClick={handleLogout}
            style={{
              padding: '0.35rem 0.75rem',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: '#f8fafc',
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        ) : (
          <>
            <Link to="/login" style={{ textDecoration: 'none', color: '#2563eb', fontWeight: 500 }}>
              Login
            </Link>
            <Link to="/register" style={{ textDecoration: 'none', color: '#0f172a', fontWeight: 500 }}>
              Register
            </Link>
          </>
        )}
      </div>
    </nav>
  );
}
