import { useEffect, useMemo, useState } from 'react';
import Home from './pages/Home';
import AllProducts from './components/products/AllProducts';
import { fetchNearbyItems } from './api/itemService';

function App() {
  const [items, setItems] = useState([]);
  const [location, setLocation] = useState({ lat: 40.73061, lng: -73.935242 });
  const [radius, setRadius] = useState(5000);
  const [query, setQuery] = useState('');
  const [currentView, setCurrentView] = useState('nearby'); // 'nearby' or 'all'

  useEffect(() => {
    fetchNearbyItems(location, radius, query).then(setItems).catch(console.error);
  }, [location, radius, query]);

  const seo = useMemo(
    () => ({
      title: 'Neighbourhood Share',
      description: 'Find trusted items in your city block in real time.'
    }),
    []
  );

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Hyper-Local Trust Network</p>
          <h1>{seo.title}</h1>
        </div>
        <div className="view-tabs">
          <button
            className={`tab-btn ${currentView === 'nearby' ? 'active' : ''}`}
            onClick={() => setCurrentView('nearby')}
          >
            Nearby
          </button>
          <button
            className={`tab-btn ${currentView === 'all' ? 'active' : ''}`}
            onClick={() => setCurrentView('all')}
          >
            All Products
          </button>
        </div>
      </header>

      <main>
        {currentView === 'nearby' ? (
          <Home
            items={items}
            location={location}
            onLocationChange={setLocation}
            radius={radius}
            onRadiusChange={setRadius}
            query={query}
            onQueryChange={setQuery}
          />
        ) : (
          <AllProducts />
        )}
      </main>
    </div>
  );
}

export default App;
