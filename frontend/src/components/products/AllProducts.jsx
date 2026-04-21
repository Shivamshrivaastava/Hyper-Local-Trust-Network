import { useState, useEffect } from 'react';
import { FaChevronLeft, FaChevronRight, FaMapMarkerAlt, FaShieldAlt, FaClock } from 'react-icons/fa';
import { request } from '../../api/api';
import './AllProducts.css';

const CATEGORIES = ['All', 'Tools', 'Electronics', 'Books', 'Furniture', 'Kitchen', 'Sports', 'Toys', 'Clothing', 'Gardening', 'Auto'];

export default function AllProducts() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [currentPage, setCurrentPage] = useState(0);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const itemsPerPage = 48;

  useEffect(() => {
    loadProducts();
  }, [currentPage, selectedCategory, searchQuery]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      let url;
      const params = new URLSearchParams({
        limit: String(itemsPerPage),
        skip: String(currentPage * itemsPerPage)
      });

      if (selectedCategory === 'All') {
        url = `/items/all?${params.toString()}`;
      } else {
        url = `/items/category/${selectedCategory}?${params.toString()}`;
      }

      if (searchQuery) {
        url += `&q=${encodeURIComponent(searchQuery)}`;
      }

      const response = await request(url);
      setProducts(response.items || response);
      setTotal(response.total || 0);
    } catch (error) {
      console.error('Error loading products:', error);
    } finally {
      setLoading(false);
    }
  };

  const maxPages = Math.ceil(total / itemsPerPage);

  return (
    <div className="all-products-page">
      <div className="products-header">
        <h1>All Products</h1>
        <p className="product-count">Total available: {total} items</p>
      </div>

      <div className="products-controls">
        <input
          type="text"
          placeholder="Search products..."
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(0);
          }}
          className="search-box"
        />

        <div className="category-filter">
          <h3>Categories</h3>
          <div className="category-buttons">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                onClick={() => {
                  setSelectedCategory(category);
                  setCurrentPage(0);
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="loading">Loading products...</div>
      ) : products.length === 0 ? (
        <div className="empty-state">No products found</div>
      ) : (
        <>
          <div className="products-grid">
            {products.map((product) => (
              <div key={product._id} className="product-card">
                <div className="product-header">
                  <span className="category-badge">{product.category}</span>
                  <span className={`status-badge ${product.verified ? 'verified' : 'pending'}`}>
                    {product.verified ? 'Verified' : 'Pending'}
                  </span>
                </div>

                <h3 className="product-title">{product.inventory.title}</h3>
                <p className="product-description">{product.inventory.description}</p>

                <div className="product-meta">
                  <span className="meta-item">
                    <FaMapMarkerAlt /> {product.location.coordinates[1].toFixed(4)}, {product.location.coordinates[0].toFixed(4)}
                  </span>
                  <span className="meta-item">
                    <FaShieldAlt /> {product.ownerName}
                  </span>
                  <span className="meta-item">
                    <FaClock /> {new Date(product.lastVerifiedAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="product-footer">
                  <span className="quantity">Qty: {product.inventory.quantity}</span>
                  <span className={`availability ${product.isAvailable ? 'available' : 'unavailable'}`}>
                    {product.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={currentPage === 0}
              onClick={() => setCurrentPage(currentPage - 1)}
            >
              <FaChevronLeft /> Previous
            </button>

            <div className="page-info">
              Page {currentPage + 1} of {Math.max(maxPages, 1)}
            </div>

            <button
              className="pagination-btn"
              disabled={currentPage >= maxPages - 1}
              onClick={() => setCurrentPage(currentPage + 1)}
            >
              Next <FaChevronRight />
            </button>
          </div>
        </>
      )}
    </div>
  );
}
