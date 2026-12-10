import { Link } from 'react-router-dom';
import { rupees, NO_IMAGE } from '../utils';

export default function PropertyCard({ p }) {
  return (
    <Link to={`/property/${p._id}`} className="prop-card">
      <div className="prop-img">
        <img src={p.images?.[0] || NO_IMAGE} alt={p.title} loading="lazy" />
        <span className="prop-type">{p.type}</span>
      </div>
      <div className="prop-body">
        <p className="prop-rent">
          {rupees(p.rent)} <small>/ month</small>
        </p>
        <h3>{p.title}</h3>
        <p className="muted">{p.location}</p>
        <p className="prop-meta">
          {p.bedrooms} bed &nbsp;|&nbsp; {p.bathrooms} bath{p.area ? <> &nbsp;|&nbsp; {p.area} sq ft</> : null}
        </p>
      </div>
    </Link>
  );
}
