import { useEffect, useState } from 'react';
import API, { errMsg } from '../api';
import PropertyCard from '../components/PropertyCard';

const emptyFilters = { location: '', minPrice: '', maxPrice: '', type: '' };

export default function Home() {
  const [filters, setFilters] = useState(emptyFilters);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadProperties = async (params = {}) => {
    setLoading(true);
    setError('');
    try {
      // drop empty fields so the url stays clean
      const query = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== ''));
      const { data } = await API.get('/properties', { params: query });
      setProperties(data);
    } catch (err) {
      setError(errMsg(err));
    }
    setLoading(false);
  };

  useEffect(() => {
    loadProperties();
  }, []);

  const handleChange = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const handleSearch = (e) => {
    e.preventDefault();
    loadProperties(filters);
  };

  const clearSearch = () => {
    setFilters(emptyFilters);
    loadProperties();
  };

  return (
    <main>
      <section className="hero">
        <div className="container">
          <h1>Find a place to rent, without the broker runaround.</h1>
          <p className="hero-sub">Browse verified homes, check the rent upfront and send a booking request in a minute.</p>

          <form className="search-box" onSubmit={handleSearch}>
            <label>
              Location
              <input name="location" placeholder="City or area" value={filters.location} onChange={handleChange} />
            </label>
            <label>
              Min rent
              <input name="minPrice" type="number" min="0" placeholder="₹ 0" value={filters.minPrice} onChange={handleChange} />
            </label>
            <label>
              Max rent
              <input name="maxPrice" type="number" min="0" placeholder="Any" value={filters.maxPrice} onChange={handleChange} />
            </label>
            <label>
              Type
              <select name="type" value={filters.type} onChange={handleChange}>
                <option value="">All types</option>
                <option>Apartment</option>
                <option>House</option>
                <option>Villa</option>
                <option>Studio</option>
                <option>PG</option>
              </select>
            </label>
            <button className="btn" type="submit">Search</button>
          </form>
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>{loading ? 'Loading homes…' : `${properties.length} homes available`}</h2>
          {Object.values(filters).some(Boolean) && (
            <button className="link-btn" onClick={clearSearch}>Clear search</button>
          )}
        </div>

        {error && <p className="alert alert-error">{error}</p>}

        {!loading && properties.length === 0 && !error && (
          <div className="empty">
            <p>No homes match this search. Try a wider rent range or another area.</p>
          </div>
        )}

        <div className="prop-grid">
          {properties.map((p) => (
            <PropertyCard key={p._id} p={p} />
          ))}
        </div>
      </section>
    </main>
  );
}
