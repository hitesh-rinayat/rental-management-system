import { useEffect, useState } from 'react';
import API, { errMsg } from '../../api';
import { formatDate } from '../../utils';

export default function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    API.get('/admin/users')
      .then((res) => setUsers(res.data))
      .catch((err) => setError(errMsg(err)));
  }, []);

  const q = search.toLowerCase();
  const shown = users.filter((u) => u.name.toLowerCase().includes(q) || u.email.includes(q));

  return (
    <>
      <div className="section-head">
        <h1 className="page-title">Users ({users.length})</h1>
        <input className="search-input" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      {error && <p className="alert alert-error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Name</th><th>Email</th><th>Phone</th><th>Bookings</th><th>Joined</th></tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan="5" className="muted">No users found.</td></tr>}
            {shown.map((u) => (
              <tr key={u._id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>{u.phone || '-'}</td>
                <td>{u.bookingCount}</td>
                <td>{formatDate(u.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
