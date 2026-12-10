import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API, { errMsg } from '../api';
import StatusBadge from '../components/StatusBadge';
import { rupees, formatDate, NO_IMAGE } from '../utils';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const { data } = await API.get('/bookings/my');
      setBookings(data);
    } catch (err) {
      setError(errMsg(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking request?')) return;
    try {
      await API.put(`/bookings/${id}/cancel`);
      load();
    } catch (err) {
      alert(errMsg(err));
    }
  };

  return (
    <main className="container section">
      <h1 className="page-title">My bookings</h1>

      {error && <p className="alert alert-error">{error}</p>}
      {loading && <p>Loading…</p>}

      {!loading && bookings.length === 0 && (
        <div className="empty">
          <p>You haven't booked anything yet.</p>
          <Link to="/" className="btn">Browse properties</Link>
        </div>
      )}

      <div className="booking-list">
        {bookings.map((b) => (
          <div className="booking-item" key={b._id}>
            <img src={b.property?.images?.[0] || NO_IMAGE} alt="" />
            <div className="booking-main">
              {b.property ? (
                <Link to={`/property/${b.property._id}`}><h3>{b.property.title}</h3></Link>
              ) : (
                <h3>Property removed</h3>
              )}
              <p className="muted">{b.property?.location}</p>
              <p>
                Move in {formatDate(b.moveInDate)} for {b.months} month{b.months > 1 ? 's' : ''}
                {b.property && <> &nbsp;|&nbsp; {rupees(b.property.rent)}/month</>}
              </p>
              <p className="muted small">Requested on {formatDate(b.createdAt)}</p>
            </div>
            <div className="booking-side">
              <StatusBadge status={b.status} />
              {b.status === 'pending' && (
                <button className="link-btn danger" onClick={() => cancel(b._id)}>Cancel request</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
