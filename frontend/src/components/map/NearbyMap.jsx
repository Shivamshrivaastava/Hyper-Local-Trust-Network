import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const pinIcon = new L.Icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.5/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.5/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.5/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41]
});

function MapUpdater({ center }) {
  const map = useMap();
  useEffect(() => {
    map.setView([center.lat, center.lng], 14);
  }, [center, map]);
  return null;
}

export default function NearbyMap({ items, center, radius }) {
  const initialPosition = useMemo(() => [center.lat, center.lng], [center]);

  return (
    <div className="map-shell">
      <MapContainer center={initialPosition} zoom={13} scrollWheelZoom style={{ height: '100%', borderRadius: 24 }}>
        <MapUpdater center={center} />
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Circle center={[center.lat, center.lng]} radius={radius} pathOptions={{ color: '#2563eb', opacity: 0.3 }} />
        {items.map((item) => (
          <Marker key={item._id} position={[item.location.coordinates[1], item.location.coordinates[0]]} icon={pinIcon}>
            <Popup>
              <strong>{item.inventory.title}</strong>
              <p>{item.inventory.description}</p>
              <p>{item.ownerName}</p>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
      <div className="map-footer">Nearby search radius: {radius}m</div>
    </div>
  );
}
