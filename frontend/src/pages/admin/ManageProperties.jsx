import { useEffect, useState } from 'react';
import API, { errMsg } from '../../api';
import { rupees } from '../../utils';

const blank = {
  title: '', description: '', location: '', address: '', rent: '', type: 'Apartment',
  bedrooms: 1, bathrooms: 1, area: '', images: '', amenities: '', available: true
};

export default function ManageProperties() {
  const [list, setList] = useState([]);
  const [form, setForm] = useState(blank);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const { data } = await API.get('/properties', { params: { all: true } });
      setList(data);
    } catch (err) {
      setError(errMsg(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setForm(blank);
    setEditId(null);
    setError('');
    setShowForm(true);
  };

  const openEdit = (p) => {
    setForm({
      ...p,
      area: p.area || '',
      images: (p.images || []).join('\n'),
      amenities: (p.amenities || []).join(', ')
    });
    setEditId(p._id);
    setError('');
    setShowForm(true);
  };

  const set = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    const payload = {
      title: form.title,
      description: form.description,
      location: form.location,
      address: form.address,
      rent: Number(form.rent),
      type: form.type,
      bedrooms: Number(form.bedrooms),
      bathrooms: Number(form.bathrooms),
      area: Number(form.area) || 0,
      available: form.available,
      images: form.images.split('\n').map((s) => s.trim()).filter(Boolean),
      amenities: form.amenities.split(',').map((s) => s.trim()).filter(Boolean)
    };

    try {
      if (editId) await API.put(`/properties/${editId}`, payload);
      else await API.post('/properties', payload);
      setShowForm(false);
      load();
    } catch (err) {
      setError(errMsg(err));
    }
    setSaving(false);
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.title}"? Its bookings will be removed too.`)) return;
    try {
      await API.delete(`/properties/${p._id}`);
      setList(list.filter((x) => x._id !== p._id));
    } catch (err) {
      alert(errMsg(err));
    }
  };

  return (
    <>
      <div className="section-head">
        <h1 className="page-title">Properties</h1>
        <button className="btn" onClick={openAdd}>Add property</button>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Title</th>
              <th>Location</th>
              <th>Type</th>
              <th>Rent</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.length === 0 && (
              <tr><td colSpan="6" className="muted">No properties yet. Add your first one.</td></tr>
            )}
            {list.map((p) => (
              <tr key={p._id}>
                <td>{p.title}</td>
                <td>{p.location}</td>
                <td>{p.type}</td>
                <td>{rupees(p.rent)}</td>
                <td>
                  <span className={p.available ? 'badge badge-approved' : 'badge badge-cancelled'}>
                    {p.available ? 'available' : 'rented'}
                  </span>
                </td>
                <td className="actions">
                  <button className="link-btn" onClick={() => openEdit(p)}>Edit</button>
                  <button className="link-btn danger" onClick={() => handleDelete(p)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showForm && (
        <div className="modal-bg" onClick={() => setShowForm(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSave}>
            <h2>{editId ? 'Edit property' : 'Add property'}</h2>
            {error && <p className="alert alert-error">{error}</p>}

            <label>Title<input name="title" required value={form.title} onChange={set} /></label>
            <div className="row-2">
              <label>City / area<input name="location" required value={form.location} onChange={set} /></label>
              <label>Monthly rent (₹)<input name="rent" type="number" min="0" required value={form.rent} onChange={set} /></label>
            </div>
            <label>Full address<input name="address" required value={form.address} onChange={set} /></label>
            <div className="row-4">
              <label>Type
                <select name="type" value={form.type} onChange={set}>
                  <option>Apartment</option><option>House</option><option>Villa</option><option>Studio</option><option>PG</option>
                </select>
              </label>
              <label>Beds<input name="bedrooms" type="number" min="0" value={form.bedrooms} onChange={set} /></label>
              <label>Baths<input name="bathrooms" type="number" min="0" value={form.bathrooms} onChange={set} /></label>
              <label>Sq ft<input name="area" type="number" min="0" value={form.area} onChange={set} /></label>
            </div>
            <label>Description<textarea name="description" rows="3" value={form.description} onChange={set} /></label>
            <label>Image URLs (one per line)<textarea name="images" rows="3" value={form.images} onChange={set} /></label>
            <label>Amenities (comma separated)<input name="amenities" value={form.amenities} onChange={set} placeholder="Parking, Lift, WiFi" /></label>
            <label className="check">
              <input type="checkbox" name="available" checked={form.available} onChange={set} /> Available for booking
            </label>

            <div className="modal-actions">
              <button type="button" className="btn btn-outline" onClick={() => setShowForm(false)}>Cancel</button>
              <button className="btn" disabled={saving}>{saving ? 'Saving…' : editId ? 'Save changes' : 'Add property'}</button>
            </div>
          </form>
        </div>
      )}
    </>
  );
}
