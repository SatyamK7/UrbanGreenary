import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import MapDraw from './components/MapDraw';
import SavedArea from './components/SavedArea';
import Recommendations from './components/Recommendations';

function Navigation() {
  return (
    <nav className="bg-gray-800 text-white p-4">
      <div className="max-w-7xl mx-auto flex space-x-6">
        <Link 
          to="/" 
          className="hover:text-gray-300 transition-colors"
        >
          Draw Area
        </Link>
        <Link 
          to="/saved-areas" 
          className="hover:text-gray-300 transition-colors"
        >
          Saved Areas
        </Link>
      </div>
    </nav>
  );
}

export default function Router() {
  return (
    <BrowserRouter>
      <Navigation />
      <Routes>
        <Route path="/" element={<MapDraw />} />
        <Route path="/saved-areas" element={<SavedArea />} />
        <Route path="/recommendations" element={<Recommendations />} />
      </Routes>
    </BrowserRouter>
  );
}