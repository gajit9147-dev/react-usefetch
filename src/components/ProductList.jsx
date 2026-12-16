import { useState } from 'react';
import useFetch from '../hooks/useFetch.js';
import './ProductList.css';

const PRODUCTS_URL = 'https://dummyjson.com/products?limit=30';
const SKELETON_COUNT = 8;

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** Products come with `images[]` (some endpoints use a single `image`/`thumbnail`). */
function imageFor(product) {
  const candidates = Array.isArray(product.images) ? product.images : [];
  const all = [...candidates, product.thumbnail, product.image];
  return all.find((image) => typeof image === 'string' && image.startsWith('http')) ?? null;
}

function ProductImage({ src, alt }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="product-card__image product-card__image--empty" role="img" aria-label="No image available">
        <span>No image</span>
      </div>
    );
  }

  return (
    <img
      className="product-card__image"
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

function ProductCard({ product }) {
  const price = Number(product.price);
  const title = product.title?.trim() || 'Untitled product';

  return (
    <li className="product-card">
      <ProductImage src={imageFor(product)} alt={title} />
      <div className="product-card__body">
        <h2 className="product-card__title">{title}</h2>
        <p className="product-card__price">
          {Number.isFinite(price) ? priceFormatter.format(price) : 'Price unavailable'}
        </p>
      </div>
    </li>
  );
}

function LoadingGrid() {
  return (
    <>
      <p className="products__status" role="status">
        Loading products…
      </p>
      <ul className="products__grid" aria-hidden="true">
        {Array.from({ length: SKELETON_COUNT }, (_, index) => (
          <li className="product-card product-card--skeleton" key={index}>
            <div className="product-card__image skeleton" />
            <div className="product-card__body">
              <div className="skeleton skeleton--line" />
              <div className="skeleton skeleton--line skeleton--short" />
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}

export default function ProductList() {
  const { data, loading, error, retry } = useFetch(PRODUCTS_URL);
  // Accept a bare array or an envelope like { products: [...] }.
  const products = Array.isArray(data) ? data : Array.isArray(data?.products) ? data.products : [];

  return (
    <section className="products" aria-busy={loading}>
      <div className="products__header">
        <h2 className="products__heading">Products</h2>
        <p className="products__hint">Fetched with the useFetch hook.</p>
      </div>

      {loading && <LoadingGrid />}

      {!loading && error && (
        <div className="products__error" role="alert">
          <p className="products__error-text">Could not load products: {error.message}</p>
          <button type="button" className="products__retry" onClick={retry}>
            Retry
          </button>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="products__status">The API returned no products.</p>
      )}

      {!loading && !error && products.length > 0 && (
        <ul className="products__grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </ul>
      )}
    </section>
  );
}
