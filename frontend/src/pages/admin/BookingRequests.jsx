import { useEffect, useState } from 'react';
import API, { errMsg } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import { rupees, formatDate } from '../../utils';

const tabs = ['pending', 'approved', 'rejected', 'cancelled', 'all'];

export default function BookingRequests() {
  const [tab, setTab] = useState('pending');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const params = tab === 'all' ? {} : { status: tab };
      const { data } = await API.get('/admin/bookings', { params });
      setBookings(data);
    } catch (err) {
      setError(errMsg(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [tab]);

  const updateStatus = async (id, status) => {
    try {
      await API.put(`/admin/bookings/${id}`, { status });
      load();
    } catch (err) {
      alert(errMsg(err));
    }
  };

  return (
    <>
      <h1 className="page-title">Booking requests</h1>

      <div className="tabs">
        {tabs.map((t) => (
          <button key={t} className={t === tab ? 'tab active' : 'tab'} onClick={() => setTab(t)}>{t}</button>
        ))}
      </div>

      {error && <p className="alert alert-error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Customer</th><th>Property</th><th>Move in</th><th>Months</th><th>Note</th><th>Status</th><th></th></tr>
          </thead>
          <tbody>
            {loading && <tr><td colSpan="7">Loading…</td></tr>}
            {!loading && bookings.length === 0 && (
              <tr><td colSpan="7" className="muted">Nothing here right now.</td></tr>
            )}
            {!loading && bookings.map((b) => (
              <tr key={b._id}>
                <td>
                  {b.user?.name || 'Deleted user'}
                  <div className="muted small">{b.user?.email}</div>
                </td>
                <td>
                  {b.property?.title || 'Removed'}
                  <div className="muted small">{b.property && `${b.property.location}, ${rupees(b.property.rent)}`}</div>
                </td>
                <td>{formatDate(b.moveInDate)}</td>
                <td>{b.months}</td>
                <td className="note-cell">{b.message || '-'}</td>
                <td><StatusBadge status={b.status} /></td>
                <td className="actions">
                  {b.status === 'pending' && (
                    <>
                      <button className="btn btn-sm" onClick={() => updateStatus(b._id, 'approved')}>Approve</button>
                      <button className="btn btn-sm btn-danger" onClick={() => updateStatus(b._id, 'rejected')}>Reject</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
