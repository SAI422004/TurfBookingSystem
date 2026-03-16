import { useState, useEffect } from 'react';
import { adminApi } from '../api';
import toast from 'react-hot-toast';

function AdminDashboard() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({});
  const [activeTab, setActiveTab] = useState('overview');
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [u, s] = await Promise.all([adminApi.getAllUsers(), adminApi.getStats()]);
      setUsers(u.data);
      setStats(s.data);
    } catch {} finally { setLoading(false); }
  };

  const loadByRole = async (role) => {
    setRoleFilter(role);
    if (!role) { loadData(); return; }
    try {
      const { data } = await adminApi.getUsersByRole(role);
      setUsers(data);
    } catch {}
  };

  const handleBlock = async (id) => {
    try { await adminApi.blockUser(id); toast.success('User blocked'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleUnblock = async (id) => {
    try { await adminApi.unblockUser(id); toast.success('User unblocked'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  const handleRemoveOwner = async (id) => {
    if (!confirm('Remove this owner and all their turfs?')) return;
    try { await adminApi.removeOwner(id); toast.success('Owner removed'); loadData(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
  };

  if (loading) return <div className="loader-container"><div className="spinner" /></div>;

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>Admin Dashboard</h1>
        <p>Platform management and user oversight</p>
      </div>

      <div className="grid grid-4" style={{ marginBottom: '32px' }}>
        <div className="stat-card"><div className="stat-icon purple">👥</div><div className="stat-info"><h3>{stats.totalUsers || users.length}</h3><p>Total Users</p></div></div>
        <div className="stat-card"><div className="stat-icon blue">🏟️</div><div className="stat-info"><h3>{stats.totalOwners || users.filter((u) => u.role === 'TURF_OWNER').length}</h3><p>Turf Owners</p></div></div>
        <div className="stat-card"><div className="stat-icon green">🏃</div><div className="stat-info"><h3>{stats.totalPlayers || users.filter((u) => u.role === 'USER').length}</h3><p>Players</p></div></div>
        <div className="stat-card"><div className="stat-icon red">🚫</div><div className="stat-info"><h3>{stats.blockedUsers || users.filter((u) => u.blocked).length}</h3><p>Blocked</p></div></div>
      </div>

      <div className="tabs">
        <button className={`tab ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>Users</button>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        {['', 'USER', 'TURF_OWNER', 'ADMIN'].map((role) => (
          <button key={role} className={`btn btn-sm ${roleFilter === role ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => loadByRole(role)}>
            {role || 'All'}
          </button>
        ))}
      </div>

      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.userId || u.id}>
                <td>#{u.userId || u.id}</td>
                <td style={{ fontWeight: 600 }}>{u.name}</td>
                <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                <td><span className={`badge ${u.role === 'ADMIN' ? 'badge-confirmed' : u.role === 'TURF_OWNER' ? 'badge-pending' : 'badge-completed'}`}>{u.role}</span></td>
                <td>
                  <span className={`badge ${u.blocked ? 'badge-cancelled' : 'badge-confirmed'}`}>
                    {u.blocked ? 'Blocked' : 'Active'}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {u.role !== 'ADMIN' && (
                      <>
                        {u.blocked ? (
                          <button className="btn btn-sm btn-success" onClick={() => handleUnblock(u.userId || u.id)}>Unblock</button>
                        ) : (
                          <button className="btn btn-sm btn-danger" onClick={() => handleBlock(u.userId || u.id)}>Block</button>
                        )}
                        {u.role === 'TURF_OWNER' && (
                          <button className="btn btn-sm btn-danger" onClick={() => handleRemoveOwner(u.userId || u.id)}>Remove</button>
                        )}
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminDashboard;
