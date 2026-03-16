import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { searchApi, turfApi } from '../api';
import toast from 'react-hot-toast';

const sportEmojis = {
  football: '⚽', cricket: '🏏', badminton: '🏸', tennis: '🎾',
  basketball: '🏀', hockey: '🏑', volleyball: '🏐',
};

function SearchPage() {
  const [searchParams] = useSearchParams();
  const [turfs, setTurfs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sport, setSport] = useState(searchParams.get('sport') || '');

  useEffect(() => {
    if (sport) searchBySport();
    else loadAllTurfs();
  }, []);

  const loadAllTurfs = async () => {
    setLoading(true);
    try {
      const { data } = await turfApi.getAll();
      setTurfs(data);
    } catch { /* ignore */ } finally { setLoading(false); }
  };

  const searchBySport = async () => {
    if (!sport) return loadAllTurfs();
    setLoading(true);
    try {
      const { data } = await searchApi.bySport(sport);
      setTurfs(data);
    } catch {
      try { const { data } = await turfApi.getBySport(sport); setTurfs(data); } catch {}
    } finally { setLoading(false); }
  };

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>Find Turfs</h1>
        <p>Search by sport, location, or discover popular turfs near you</p>
      </div>

      <div className="search-bar">
        <select className="form-input" value={sport} onChange={(e) => setSport(e.target.value)} style={{ maxWidth: '200px' }}>
          <option value="">All Sports</option>
          <option value="football">Football</option>
          <option value="cricket">Cricket</option>
          <option value="badminton">Badminton</option>
          <option value="basketball">Basketball</option>
          <option value="tennis">Tennis</option>
          <option value="hockey">Hockey</option>
        </select>
        <button onClick={searchBySport} className="btn btn-primary">Search by Sport</button>
      </div>

      {loading ? (
        <div className="loader-container"><div className="spinner" /></div>
      ) : turfs.length === 0 ? (
        <div className="empty-state">
          <div className="emoji">🔍</div>
          <h3>No turfs found</h3>
          <p>Try a different search or check back later</p>
        </div>
      ) : (
        <div className="grid grid-3">
          {turfs.map((turf) => (
            <Link key={turf.turfId} to={`/turfs/${turf.turfId}`} className="turf-card">
              <div className="turf-card-image">
                <span className="sport-emoji">{sportEmojis[turf.sportType?.toLowerCase()] || '🏟️'}</span>
                <span className="turf-card-badge">{turf.sportType}</span>
              </div>
              <div className="turf-card-content">
                <h3>{turf.name}</h3>
                <div className="turf-card-meta">
                  {turf.city && <span>📍 {turf.city}{turf.address ? ` — ${turf.address}` : ''}</span>}
                  <span>👥 {turf.minPlayers}-{turf.maxPlayers} players</span>
                  {turf.distance != null && <span>📏 {turf.distance} km away</span>}
                </div>
                <div className="turf-card-footer">
                  <span className="turf-price">₹{turf.pricePerPerson}<small>/person</small></span>
                  <span className="btn btn-sm btn-primary">View Details</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchPage;
