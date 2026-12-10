import { NavLink, Outlet } from 'react-router-dom';

export default function AdminLayout() {
  return (
    <div className="admin">
      <aside className="sidebar">
        <p className="sidebar-title">Admin</p>
        <NavLink to="/admin" end>Dashboard</NavLink>
        <NavLink to="/admin/properties">Properties</NavLink>
        <NavLink to="/admin/bookings">Booking requests</NavLink>
        <NavLink to="/admin/users">Users</NavLink>
      </aside>
      <section className="admin-content">
        <Outlet />
      </section>
    </div>
  );
}
