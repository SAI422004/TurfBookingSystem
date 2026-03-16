import { useState, useEffect } from 'react';
import { bookingApi } from '../api';
import toast from 'react-hot-toast';

function BookingHistoryPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadBookings(); }, []);

  const loadBookings = async () => {
    try {
      const { data } = await bookingApi.getUserHistory();
      setBookings(data);
    } catch {} finally { setLoading(false); }
  };

  const handleCancel = async (id) => {
    if (!confirm('Cancel this booking? A refund will be processed.')) return;
    try {
      await bookingApi.cancel(id);
      toast.success('Booking cancelled. Refund processed.');
      loadBookings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancellation failed');
    }
  };

  if (loading) return <div className="loader-container"><div className="spinner" /></div>;

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>My Bookings</h1>
        <p>View and manage your booking history</p>
      </div>

      {bookings.length === 0 ? (
        <div className="empty-state">
          <div className="emoji">📅</div>
          <h3>No bookings yet</h3>
          <p>Search for turfs and book your first slot!</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Turf</th>
                <th>Date</th>
                <th>Time</th>
                <th>Players</th>
                <th>Amount</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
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
                    {(b.status === 'PENDING' || b.status === 'CONFIRMED') && (
                      <button className="btn btn-sm btn-danger" onClick={() => handleCancel(b.bookingId)}>Cancel</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default BookingHistoryPage;
