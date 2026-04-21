import { useState } from 'react';
import { FaMapMarkerAlt, FaShieldAlt, FaClock } from 'react-icons/fa';
import RequestModal from '../exchange/RequestModal';

export default function InventoryCard({ item }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <article className="inventory-card">
        <div className="inventory-card-header">
          <div>
            <p className="category-label">{item.category}</p>
            <h3>{item.inventory.title}</h3>
          </div>
          <span className={`tag ${item.verified ? 'tag-verified' : 'tag-pending'}`}>{item.verified ? 'Verified' : 'Pending'}</span>
        </div>

        <p className="inventory-description">{item.inventory.description || 'No description provided.'}</p>

        <div className="inventory-meta">
          <span><FaMapMarkerAlt /> {item.location.coordinates[1].toFixed(3)}, {item.location.coordinates[0].toFixed(3)}</span>
          <span><FaShieldAlt /> Reputation-ready</span>
          <span><FaClock /> {new Date(item.lastVerifiedAt).toLocaleDateString()}</span>
        </div>

        <div className="inventory-footer">
          <div>
            <p className="inventory-owner">Lender: {item.ownerName}</p>
            <p className="inventory-quantity">Qty: {item.inventory.quantity}</p>
          </div>
          <button type="button" className="request-button" onClick={() => setOpen(true)}>
            Request
          </button>
        </div>
      </article>
      {open && <RequestModal item={item} onClose={() => setOpen(false)} />}
    </>
  );
}
