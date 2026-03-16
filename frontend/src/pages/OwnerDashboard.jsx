import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { turfApi, bookingApi } from '../api';
import toast from 'react-hot-toast';

function OwnerDashboard() {
  const [turfs, setTurfs] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [activeTab, setActiveTab] = useState('turfs');
  const [loading, setLoading] = useState(true);
  const [slotModal, setSlotModal] = useState(null);
  const [slotForm, setSlotForm] = useState({ date: '', startTime: '', endTime: '' });

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [t, b] = await Promise.all([turfApi.getByOwner(), bookingApi.getOwnerBookings()]);
      setTurfs(t.data);
      setBookings(b.data);
    } catch {} finally { setLoading(false); }
  };

  const handleAccept = async (id) => {
    try { await bookingApi.accept(id); toast.success('Booking accepted'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleReject = async (id) => {
    if (!confirm('Reject this booking?')) return;
    try { await bookingApi.reject(id); toast.success('Booking rejected'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleDeleteTurf = async (id) => {
    if (!confirm('Deactivate this turf?')) return;
    try { await turfApi.delete(id); toast.success('Turf deactivated'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    try {
      await turfApi.createSlot(slotModal, slotForm);
      toast.success('Slot created');
      setSlotModal(null);
      setSlotForm({ date: '', startTime: '', endTime: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="loader-container"><div className="spinner" /></div>;

  const pendingBookings = bookings.filter((b) => b.status === 'PENDING');

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>Owner Dashboard</h1>
        <p>Manage your turfs, slots, and bookings</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '32px' }}>
        <div className="stat-card">
          <div className="stat-icon teal">🏟️</div>
          <div className="stat-info"><h3>{turfs.length}</h3><p>My Turfs</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">📅</div>
          <div className="stat-info"><h3>{bookings.length}</h3><p>Total Bookings</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⏳</div>
          <div className="stat-info"><h3>{pendingBookings.length}</h3><p>Pending</p></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">💰</div>
          <div className="stat-info">
            <h3>₹{bookings.filter((b) => b.status === 'CONFIRMED').reduce((a, b) => a + (b.totalPrice || 0), 0)}</h3>
            <p>Revenue</p>
          </div>
        </div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'turfs' ? 'active' : ''}`} onClick={() => setActiveTab('turfs')}>My Turfs</button>
        <button className={`tab ${activeTab === 'bookings' ? 'active' : ''}`} onClick={() => setActiveTab('bookings')}>
          Bookings {pendingBookings.length > 0 && <span className="badge badge-pending" style={{ marginLeft: '6px' }}>{pendingBookings.length}</span>}
        </button>
      </div>

      {activeTab === 'turfs' && (
        <>
          <div style={{ marginBottom: '20px' }}>
            <Link to="/owner/turfs/new" className="btn btn-primary">+ Add New Turf</Link>
          </div>
          {turfs.length === 0 ? (
            <div className="empty-state"><div className="emoji">🏟️</div><h3>No turfs yet</h3><p>Create your first turf listing</p></div>
          ) : (
            <div className="grid grid-3">
              {turfs.map((turf) => (
                <div key={turf.turfId} className="card">
                  <div className="card-header">
                    <div>
                      <div className="card-title">{turf.name}</div>
                      <div className="card-subtitle">{turf.sportType} • {turf.city}</div>
                    </div>
                    <span className="badge badge-confirmed">{turf.isActive ? 'Active' : 'Inactive'}</span>
                  </div>
                  <div className="card-body">
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <p>👥 {turf.minPlayers}-{turf.maxPlayers} players</p>
                      <p>💰 ₹{turf.pricePerPerson}/person</p>
                    </div>
                  </div>
                  <div className="card-footer">
                    <button className="btn btn-sm btn-outline" onClick={() => setSlotModal(turf.turfId)}>+ Add Slot</button>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <Link to={`/owner/turfs/${turf.turfId}/edit`} className="btn btn-sm btn-secondary">Edit</Link>
                      <button className="btn btn-sm btn-danger" onClick={() => handleDeleteTurf(turf.turfId)}>Delete</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'bookings' && (
        bookings.length === 0 ? (
          <div className="empty-state"><div className="emoji">📅</div><h3>No bookings yet</h3></div>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead><tr><th>ID</th><th>Turf</th><th>Date</th><th>Time</th><th>Players</th><th>Amount</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.bookingId}>
                    <td>#{b.bookingId}</td>
                    <td style={{ fontWeight: 600 }}>{b.turfName}</td>
                    <td>{b.bookingDate || 'N/A'}</td>
                    <td>{b.slotStartTime?.slice(0, 5)} - {b.slotEndTime?.slice(0, 5)}</td>
                    <td>{b.playersJoined}</td>
                    <td style={{ fontWeight: 700, color: 'var(--accent)' }}>₹{b.totalPrice}</td>
                    <td><span className={`badge badge-${b.status?.toLowerCase()}`}>{b.status}</span></td>
                    <td>
                      {b.status === 'PENDING' && (
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-sm btn-success" onClick={() => handleAccept(b.bookingId)}>Accept</button>
                          <button className="btn btn-sm btn-danger" onClick={() => handleReject(b.bookingId)}>Reject</button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}

      {slotModal && (
        <div className="modal-overlay" onClick={() => setSlotModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Time Slot</h2>
            <form onSubmit={handleCreateSlot}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input type="date" className="form-input" required value={slotForm.date}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setSlotForm({ ...slotForm, date: e.target.value })} />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Start Time</label>
                  <input type="time" className="form-input" required value={slotForm.startTime}
                    onChange={(e) => setSlotForm({ ...slotForm, startTime: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">End Time</label>
                  <input type="time" className="form-input" required value={slotForm.endTime}
                    onChange={(e) => setSlotForm({ ...slotForm, endTime: e.target.value })} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px' }}>
                <button type="submit" className="btn btn-primary">Create Slot</button>
                <button type="button" className="btn btn-secondary" onClick={() => setSlotModal(null)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default OwnerDashboard;
