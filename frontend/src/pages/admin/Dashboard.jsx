import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import API, { errMsg } from '../../api';
import StatusBadge from '../../components/StatusBadge';
import { formatDate } from '../../utils';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/admin/stats')
      .then((res) => setStats(res.data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  if (error) return <p className="alert alert-error">{error}</p>;
  if (!stats) return <p>Loading dashboard…</p>;

  const { byStatus } = stats;
  const statusRows = ['pending', 'approved', 'rejected', 'cancelled'];
  const biggest = Math.max(1, ...statusRows.map((s) => byStatus[s]));

  return (
    <>
      <h1 className="page-title">Dashboard</h1>

      <div className="stat-row">
        <div className="stat">
          <span>Properties</span>
          <strong>{stats.totalProperties}</strong>
          <small>{stats.availableProperties} still available</small>
        </div>
        <div className="stat">
          <span>Customers</span>
          <strong>{stats.totalUsers}</strong>
          <small>registered accounts</small>
        </div>
        <div className="stat">
          <span>Bookings</span>
          <strong>{stats.totalBookings}</strong>
          <small>all time</small>
        </div>
        <div className="stat stat-warn">
          <span>Waiting for you</span>
          <strong>{byStatus.pending}</strong>
          <small><Link to="/admin/bookings">Review requests</Link></small>
        </div>
      </div>

      <div className="dash-grid">
        <div className="panel">
          <h3>Bookings by status</h3>
          {statusRows.map((s) => (
            <div className="bar-row" key={s}>
              <span className="bar-label">{s}</span>
              <div className="bar-track">
                <div className={`bar bar-${s}`} style={{ width: `${(byStatus[s] / biggest) * 100}%` }} />
              </div>
              <span className="bar-num">{byStatus[s]}</span>
            </div>
          ))}
        </div>

        <div className="panel">
          <h3>Latest requests</h3>
          {stats.recent.length === 0 ? (
            <p className="muted">No bookings yet.</p>
          ) : (
            <ul className="recent">
              {stats.recent.map((b) => (
                <li key={b._id}>
                  <div>
                    <strong>{b.user?.name || 'Deleted user'}</strong>
                    <p className="muted small">{b.property?.title || 'Removed property'} · {formatDate(b.createdAt)}</p>
                  </div>
                  <StatusBadge status={b.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
