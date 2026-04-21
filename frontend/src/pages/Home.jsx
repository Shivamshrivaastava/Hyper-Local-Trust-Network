import { useMemo } from 'react';
import InventoryList from '../components/inventory/InventoryList';
import NearbyMap from '../components/map/NearbyMap';

export default function Home({ items, location, onLocationChange, radius, onRadiusChange, query, onQueryChange }) {
  const availableCount = items.length;
  const pinnedItems = useMemo(() => items.slice(0, 8), [items]);
  const popularCategories = useMemo(() => {
    const counts = items.reduce((acc, item) => {
      const key = item.category || 'Other';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {});
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
  }, [items]);

  const quickSearchTerms = ['drill', 'charger', 'speaker', 'camera', 'ladder', 'chair'];

  function handleUseMyLocation() {
    navigator.geolocation?.getCurrentPosition(
      (position) => {
        onLocationChange({ lat: position.coords.latitude, lng: position.coords.longitude });
      },
      () => {}
    );
  }

  return (
    <section className="home-grid">
      <div className="hero-panel">
        <div className="hero-copy">
          <span className="badge">Neighbourhood-first</span>
          <h2>Instantly locate trusted resources near you.</h2>
          <p>Browse verified local listings for tools, emergency supplies, and shared essentials inside your block.</p>
        </div>
        <div className="controls-card">
          <label>
            Search listings
            <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Search for drills, kits, chargers..." />
          </label>
          <label>
            Radius ({radius}m)
            <input type="range" min="500" max="15000" step="250" value={radius} onChange={(event) => onRadiusChange(Number(event.target.value))} />
          </label>
          <div className="nearby-actions">
            <button className="action-button" type="button" onClick={() => onLocationChange(location)}>
              Refresh nearby inventory
            </button>
            <button className="button-secondary" type="button" onClick={handleUseMyLocation}>
              Use my location
            </button>
          </div>
          <div className="status-pill">{availableCount} nearby items available</div>
        </div>
      </div>

      <div className="map-region">
        <NearbyMap items={pinnedItems} center={location} radius={radius} />
      </div>

      <div className="inventory-region">
        <InventoryList items={items} />
      </div>

      <div className="inventory-region nearby-insights">
        <h3>Nearby Insights</h3>
        <p className="insights-subtext">Use quick filters to find products fast in the Nearby view.</p>
        <div className="quick-search-row">
          {quickSearchTerms.map((term) => (
            <button key={term} type="button" className="chip-button" onClick={() => onQueryChange(term)}>
              {term}
            </button>
          ))}
        </div>
        <div className="category-strip">
          {popularCategories.length ? (
            popularCategories.map(([category, count]) => (
              <div key={category} className="category-tile">
                <strong>{category}</strong>
                <span>{count} nearby items</span>
              </div>
            ))
          ) : (
            <div className="empty-inline">No matching items yet. Try clearing search or increasing radius.</div>
          )}
        </div>
      </div>
    </section>
  );
}
