import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import "./theme.css";
import Overview from "./pages/Overview.jsx";
import Artisans from "./pages/Artisans.jsx";
import Products from "./pages/Products.jsx";
import Channels from "./pages/Channels.jsx";

function Sidebar() {
  return (
    <nav className="sidebar">
      <div className="brand">Karigar Setu</div>
      <NavLink to="/" end>Overview</NavLink>
      <NavLink to="/artisans">Artisans</NavLink>
      <NavLink to="/products">Products</NavLink>
      <NavLink to="/channels">Channels</NavLink>
    </nav>
  );
}

function App() {
  return (
    <BrowserRouter>
      <div className="app-shell">
        <Sidebar />
        <main className="main">
          <Routes>
            <Route path="/" element={<Overview />} />
            <Route path="/artisans" element={<Artisans />} />
            <Route path="/products" element={<Products />} />
            <Route path="/channels" element={<Channels />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
