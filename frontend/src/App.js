import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Books from './pages/Books';
import BookDetail from './pages/BookDetail';
import Authors from './pages/Authors';
import Stats from './pages/AddBook';
import './App.css';
import Footer from './Components/Footer';
import Header from './Components/Header';
import AddBook from './pages/AddBook';

function App() {
  return (
    <BrowserRouter>
      <div className="App">
      <Header />
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/add-book" element={<AddBook />} />
          <Route path="/books" element={<Books />} />
          <Route path="/books/:id" element={<BookDetail />} />
          <Route path="/authors" element={<Authors />} />
        </Routes>
        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;