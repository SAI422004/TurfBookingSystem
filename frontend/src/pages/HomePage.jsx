import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const sportEmojis = {
  football: '⚽', cricket: '🏏', badminton: '🏸', tennis: '🎾',
  basketball: '🏀', hockey: '🏑', volleyball: '🏐', default: '🏟️',
};

function HomePage() {
  const { user } = useAuth();

  return (
    <div className="fade-in">
      <section className="hero">
        <div className="hero-content">
          <h1>
            Book Your Perfect <br />
            <span className="gradient">Sports Turf</span>
          </h1>
          <p>
            Discover and book nearby sports turfs instantly. Football, cricket, badminton and more — all in one platform with real-time availability.
          </p>
          <div className="hero-actions">
            <Link to="/search" className="btn btn-primary btn-lg">🔍 Find Nearby Turfs</Link>
            {!user && <Link to="/register" className="btn btn-outline btn-lg">Get Started Free</Link>}
            {user?.role === 'TURF_OWNER' && (
              <Link to="/owner/dashboard" className="btn btn-outline btn-lg">Owner Dashboard</Link>
            )}
          </div>
          <div className="hero-stats">
            <div className="hero-stat"><h3>500+</h3><p>Turfs Listed</p></div>
            <div className="hero-stat"><h3>10K+</h3><p>Bookings Made</p></div>
            <div className="hero-stat"><h3>50+</h3><p>Cities Covered</p></div>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="section">
          <div className="section-header">
            <h2>Popular Sports</h2>
          </div>
          <div className="grid grid-4">
            {['Football', 'Cricket', 'Badminton', 'Basketball'].map((sport) => (
              <Link key={sport} to={`/search?sport=${sport.toLowerCase()}`} className="turf-card" style={{ textDecoration: 'none' }}>
                <div className="turf-card-image" style={{ height: '120px' }}>
                  <span className="sport-emoji">{sportEmojis[sport.toLowerCase()] || '🏟️'}</span>
                </div>
                <div className="turf-card-content" style={{ textAlign: 'center' }}>
                  <h3>{sport}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Find {sport} turfs near you</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="section">
          <div className="section-header">
            <h2>How It Works</h2>
          </div>
          <div className="grid grid-3">
            {[
              { emoji: '🔍', title: 'Search', desc: 'Find turfs near you by sport, location, or availability' },
              { emoji: '📅', title: 'Book', desc: 'Pick your preferred slot and book instantly with wallet payment' },
              { emoji: '🏃', title: 'Play', desc: 'Show up and enjoy your game. Cancellation up to 1 hour before' },
            ].map((step, i) => (
              <div key={i} className="card slide-up" style={{ textAlign: 'center', animationDelay: `${i * 0.1}s` }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>{step.emoji}</div>
                <h3 style={{ marginBottom: '8px' }}>{step.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default HomePage;
