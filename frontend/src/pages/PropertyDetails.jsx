import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import API, { errMsg } from '../api';
import { useAuth } from '../context/AuthContext';
import { rupees, NO_IMAGE } from '../utils';

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [property, setProperty] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [error, setError] = useState('');

  const today = new Date().toISOString().split('T')[0];
  const [booking, setBooking] = useState({ moveInDate: today, months: 11, message: '' });
  const [bookMsg, setBookMsg] = useState({ type: '', text: '' });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    API.get(`/properties/${id}`)
      .then((res) => setProperty(res.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  const handleBook = async (e) => {
    e.preventDefault();
    setSending(true);
    setBookMsg({ type: '', text: '' });
    try {
      await API.post('/bookings', { propertyId: id, ...booking });
      setBookMsg({ type: 'success', text: 'Request sent. You can track it under My bookings.' });
    } catch (err) {
      setBookMsg({ type: 'error', text: errMsg(err) });
    }
    setSending(false);
  };

  if (error) return <main className="container section"><p className="alert alert-error">{error}</p></main>;
  if (!property) return <main className="container section"><p>Loading…</p></main>;

  const images = property.images?.length ? property.images : [NO_IMAGE];

  return (
    <main className="container section">
      <Link to="/" className="back-link">← Back to listings</Link>

      <div className="details">
        <div className="gallery">
          <img className="gallery-main" src={images[activeImg]} alt={property.title} />
          {images.length > 1 && (
            <div className="thumbs">
              {images.map((src, i) => (
                <button key={i} className={i === activeImg ? 'thumb active' : 'thumb'} onClick={() => setActiveImg(i)}>
                  <img src={src} alt={`Photo ${i + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="details-info">
          <span className="prop-type static">{property.type}</span>
          <h1>{property.title}</h1>
          <p className="muted">{property.address}</p>
          <p className="details-rent">{rupees(property.rent)} <small>per month</small></p>

          <div className="facts">
            <div><strong>{property.bedrooms}</strong><span>Bedrooms</span></div>
            <div><strong>{property.bathrooms}</strong><span>Bathrooms</span></div>
            <div><strong>{property.area || '-'}</strong><span>Sq ft</span></div>
          </div>

          {property.description && <p className="desc">{property.description}</p>}

          {property.amenities?.length > 0 && (
            <div className="amenities">
              {property.amenities.map((a) => <span key={a}>{a}</span>)}
            </div>
          )}

          <div className="book-panel">
            {!property.available ? (
              <p className="alert alert-error">This home has already been rented out.</p>
            ) : !user ? (
              <p>
                <Link to="/login" state={{ from: `/property/${id}` }}>Log in</Link> to send a booking request.
              </p>
            ) : user.role === 'admin' ? (
              <p className="muted">You are logged in as admin. Bookings are made from customer accounts.</p>
            ) : (
              <form onSubmit={handleBook}>
                <h3>Request to book</h3>
                <div className="row-2">
                  <label>
                    Move-in date
                    <input type="date" min={today} required value={booking.moveInDate}
                      onChange={(e) => setBooking({ ...booking, moveInDate: e.target.value })} />
                  </label>
                  <label>
                    Duration (months)
                    <input type="number" min="1" max="36" required value={booking.months}
                      onChange={(e) => setBooking({ ...booking, months: e.target.value })} />
                  </label>
                </div>
                <label>
                  Note for the owner
                  <textarea rows="3" placeholder="Optional - e.g. family of 3, need parking"
                    value={booking.message} onChange={(e) => setBooking({ ...booking, message: e.target.value })} />
                </label>
                {bookMsg.text && <p className={`alert alert-${bookMsg.type}`}>{bookMsg.text}</p>}
                <button className="btn btn-block" disabled={sending}>{sending ? 'Sending…' : 'Send booking request'}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
