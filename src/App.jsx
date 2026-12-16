import ProductList from './components/ProductList.jsx';

export default function App() {
  return (
    <div className="page">
      <header className="page__header">
        <h1 className="page__title">useFetch</h1>
        <p className="page__subtitle">
          A custom React hook that handles loading, errors and cleanup for you.
        </p>
      </header>
      <main>
        <ProductList />
      </main>
      <footer className="page__footer">
        Data from{' '}
        <a href="https://api.escuelajs.co/api/v1/products" target="_blank" rel="noreferrer">
          api.escuelajs.co
        </a>
      </footer>
    </div>
  );
}
