import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { turfApi, bookingApi } from '../api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const sportEmojis = {
  football: '⚽', cricket: '🏏', badminton: '🏸', tennis: '🎾',
  basketball: '🏀', hockey: '🏑', volleyball: '🏐',
};

function TurfDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [turf, setTurf] = useState(null);
  const [slots, setSlots] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [players, setPlayers] = useState(1);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => { loadTurf(); }, [id]);
  useEffect(() => { if (turf) loadSlots(); }, [selectedDate, turf]);

  const loadTurf = async () => {
    try {
      const { data } = await turfApi.getById(id);
      setTurf(data);
    } catch { toast.error('Turf not found'); navigate('/search'); }
    finally { setLoading(false); }
  };

  const loadSlots = async () => {
    try {
      const { data } = await turfApi.getAvailableSlots(id, selectedDate);
      setSlots(data);
    } catch { setSlots([]); }
  };

  const handleBook = async () => {
    if (!user) { navigate('/login'); return; }
    if (!selectedSlot) { toast.error('Select a time slot'); return; }
    setBooking(true);
    try {
      await bookingApi.create({
        turfId: parseInt(id),
        slotId: selectedSlot.slotId,
        playersJoined: players,
        bookingDate: selectedDate,
      });
      toast.success('Booking created successfully!');
      navigate('/bookings');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    } finally { setBooking(false); }
  };

  if (loading) return <div className="loader-container"><div className="spinner" /></div>;
  if (!turf) return null;

  return (
    <div className="container fade-in">
      <div className="turf-detail-hero">
        <span style={{ position: 'relative', zIndex: 1 }}>{sportEmojis[turf.sportType?.toLowerCase()] || '🏟️'}</span>
      </div>

      <div className="turf-detail-info">
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '8px' }}>{turf.name}</h1>
          <span className="badge badge-confirmed" style={{ marginBottom: '20px', display: 'inline-block' }}>{turf.sportType}</span>
          {turf.description && <p style={{ color: 'var(--text-secondary)', marginTop: '16px', lineHeight: 1.7 }}>{turf.description}</p>}

          <div style={{ marginTop: '24px' }}>
            <div className="info-item"><span className="icon">📍</span> {turf.address || 'N/A'}, {turf.city || 'N/A'}</div>
            <div className="info-item"><span className="icon">👥</span> {turf.minPlayers} - {turf.maxPlayers} players</div>
            <div className="info-item"><span className="icon">💰</span> ₹{turf.pricePerPerson} per person</div>
          </div>

          <div className="section" style={{ marginTop: '32px' }}>
            <h2 style={{ marginBottom: '16px' }}>Available Slots</h2>
            <div className="form-group" style={{ maxWidth: '250px' }}>
              <label className="form-label">Select Date</label>
              <input type="date" className="form-input" value={selectedDate}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => { setSelectedDate(e.target.value); setSelectedSlot(null); }} />
            </div>

            {slots.length === 0 ? (
              <p style={{ color: 'var(--text-muted)' }}>No available slots for this date</p>
            ) : (
              <div className="slots-grid">
                {slots.map((slot) => (
                  <div key={slot.slotId}
                    className={`slot-card ${selectedSlot?.slotId === slot.slotId ? 'selected' : ''} ${!slot.isAvailable ? 'unavailable' : ''}`}
                    onClick={() => slot.isAvailable && setSelectedSlot(slot)}>
                    <div className="slot-time">{slot.startTime?.slice(0, 5)} - {slot.endTime?.slice(0, 5)}</div>
                    <div className="slot-players">{slot.currentPlayers || 0}/{turf.maxPlayers} joined</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div>
          <div className="card" style={{ position: 'sticky', top: '96px' }}>
            <h3 style={{ marginBottom: '20px' }}>Book This Turf</h3>
            <div className="form-group">
              <label className="form-label">Number of Players</label>
              <input type="number" className="form-input" min="1" max={turf.maxPlayers}
                value={players} onChange={(e) => setPlayers(parseInt(e.target.value) || 1)} />
            </div>
            {selectedSlot && (
              <div style={{ background: 'var(--primary-light)', padding: '16px', borderRadius: 'var(--radius-sm)', marginBottom: '16px' }}>
                <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Selected Slot</p>
                <p style={{ fontWeight: 700 }}>{selectedDate} | {selectedSlot.startTime?.slice(0, 5)} - {selectedSlot.endTime?.slice(0, 5)}</p>
              </div>
            )}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '16px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total</span>
              <span style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent)' }}>₹{(turf.pricePerPerson * players).toFixed(0)}</span>
            </div>
            <button className="btn btn-primary btn-block btn-lg" disabled={!selectedSlot || booking} onClick={handleBook}>
              {booking ? 'Processing...' : user ? 'Book Now' : 'Login to Book'}
            </button>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '12px', textAlign: 'center' }}>Free cancellation up to 1 hour before slot</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TurfDetailPage;
