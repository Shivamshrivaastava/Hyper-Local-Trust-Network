import { useState } from 'react';

export default function RequestModal({ item, onClose }) {
  const [message, setMessage] = useState(`Hi ${item.ownerName}, I need this item for a few hours.`);

  return (
    <div className="modal-backdrop">
      <div className="modal-card">
        <header className="modal-header">
          <h2>Request {item.inventory.title}</h2>
          <button className="close-button" onClick={onClose}>&times;</button>
        </header>
        <p>Send a quick note to the lender to secure this neighbour-share.</p>
        <textarea value={message} onChange={(event) => setMessage(event.target.value)} />
        <div className="modal-actions">
          <button type="button" className="button-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="button-primary" onClick={onClose}>
            Send request
          </button>
        </div>
      </div>
    </div>
  );
}
