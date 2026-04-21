import InventoryCard from './InventoryCard';

export default function InventoryList({ items }) {
  if (!items.length) {
    return <div className="empty-state">No nearby resources found. Try widening your radius or searching a different keyword.</div>;
  }

  return (
    <div className="inventory-list">
      {items.map((item) => (
        <InventoryCard key={item._id} item={item} />
      ))}
    </div>
  );
}
