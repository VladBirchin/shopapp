import './App.css';
import React from 'react';
import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';

function App() {
  return (
    <div className="App" style={{ padding: 0, textAlign: 'left' }}>
      <header className="app-header">
        <div className="app-header-inner container">
          <Link to="/" className="brand">
            <span className="brand-dot" />
            Shop
          </Link>
        </div>
      </header>
      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/product/:id" element={<ProductDetail />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
