import { useEffect, useState } from 'react';
import { fetchAllProducts } from '../../api/itemService';
import InventoryCard from './InventoryCard';

export default function AllProducts() {
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    async function loadAllProducts() {
      try {
        setLoading(true);
        const response = await fetchAllProducts({ limit: 1200, skip: 0 });
        if (!mounted) return;
        setProducts(response.items || []);
        setTotal(response.total || 0);
      } catch (err) {
        if (!mounted) return;
        setError(err?.message || 'Failed to load products');
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadAllProducts();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <div className="empty-state">Loading all products...</div>;
  }

  if (error) {
    return <div className="empty-state">{error}</div>;
  }

  return (
    <section className="all-products-section">
      <div className="all-products-header">
        <h2>All Products</h2>
        <span className="status-pill">{total} total products</span>
      </div>
      <div className="inventory-list">
        {products.map((item) => (
          <InventoryCard key={item._id} item={item} />
        ))}
      </div>
    </section>
  );
}
