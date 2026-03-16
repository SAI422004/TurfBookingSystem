import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { turfApi } from '../api';
import toast from 'react-hot-toast';

function OwnerTurfForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', sportType: 'football',
    address: '', city: '',
    pricePerPerson: '', minPlayers: '2', maxPlayers: '22',
  });

  useEffect(() => {
    if (isEdit) loadTurf();
  }, [id]);

  const loadTurf = async () => {
    try {
      const { data } = await turfApi.getById(id);
      setForm({
        name: data.name || '', description: data.description || '', sportType: data.sportType || 'football',
        address: data.address || '', city: data.city || '',
        pricePerPerson: data.pricePerPerson?.toString() || '', minPlayers: data.minPlayers?.toString() || '2',
        maxPlayers: data.maxPlayers?.toString() || '22',
      });
    } catch { toast.error('Turf not found'); navigate('/owner/dashboard'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      pricePerPerson: parseFloat(form.pricePerPerson),
      minPlayers: parseInt(form.minPlayers),
      maxPlayers: parseInt(form.maxPlayers),
    };

    try {
      if (isEdit) {
        await turfApi.update(id, payload);
        toast.success('Turf updated');
      } else {
        await turfApi.create(payload);
        toast.success('Turf created');
      }
      navigate('/owner/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  return (
    <div className="container fade-in">
      <div className="page-header">
        <h1>{isEdit ? 'Edit Turf' : 'Create New Turf'}</h1>
        <p>{isEdit ? 'Update your turf details' : 'Add a new turf to the platform'}</p>
      </div>

      <div style={{ maxWidth: '700px' }}>
        <form onSubmit={handleSubmit}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '20px' }}>Basic Information</h3>
            <div className="form-group">
              <label className="form-label">Turf Name</label>
              <input className="form-input" placeholder="e.g. Sports Arena" required value={form.name} onChange={set('name')} />
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-textarea" placeholder="Describe your turf..." value={form.description} onChange={set('description')} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Sport Type</label>
                <select className="form-select" value={form.sportType} onChange={set('sportType')}>
                  <option value="football">Football</option>
                  <option value="cricket">Cricket</option>
                  <option value="badminton">Badminton</option>
                  <option value="basketball">Basketball</option>
                  <option value="tennis">Tennis</option>
                  <option value="hockey">Hockey</option>
                  <option value="volleyball">Volleyball</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Price Per Person (₹)</label>
                <input type="number" className="form-input" placeholder="500" required value={form.pricePerPerson} onChange={set('pricePerPerson')} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Min Players</label>
                <input type="number" className="form-input" value={form.minPlayers} onChange={set('minPlayers')} />
              </div>
              <div className="form-group">
                <label className="form-label">Max Players</label>
                <input type="number" className="form-input" value={form.maxPlayers} onChange={set('maxPlayers')} />
              </div>
            </div>
          </div>

          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '20px' }}>Location</h3>
            <div className="form-group">
              <label className="form-label">Address</label>
              <input className="form-input" placeholder="Street address" value={form.address} onChange={set('address')} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" placeholder="Mumbai" required value={form.city} onChange={set('city')} />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px' }}>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
              {loading ? 'Saving...' : isEdit ? 'Update Turf' : 'Create Turf'}
            </button>
            <button type="button" className="btn btn-secondary btn-lg" onClick={() => navigate('/owner/dashboard')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default OwnerTurfForm;
