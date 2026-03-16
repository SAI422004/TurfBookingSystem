import { useAuth } from '../context/AuthContext';

function ProfilePage() {
  const { user } = useAuth();

  if (!user) return null;

  const roleLabels = { USER: '🏃 Player', TURF_OWNER: '🏟️ Turf Owner', ADMIN: '🔐 Administrator' };

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>My Profile</h1>
      </div>

      <div style={{ maxWidth: '500px' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '24px' }}>
            <div style={{
              width: '72px', height: '72px', borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '28px', fontWeight: 800, color: 'white',
            }}>
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 style={{ fontSize: '24px', fontWeight: 700 }}>{user.name}</h2>
              <span className="badge badge-confirmed">{roleLabels[user.role] || user.role}</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="info-item">
              <span className="icon">📧</span>
              <div><span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Email</span><br />{user.email}</div>
            </div>
            <div className="info-item">
              <span className="icon">🔑</span>
              <div><span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>User ID</span><br />#{user.id}</div>
            </div>
            <div className="info-item">
              <span className="icon">🏷️</span>
              <div><span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Role</span><br />{user.role}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
