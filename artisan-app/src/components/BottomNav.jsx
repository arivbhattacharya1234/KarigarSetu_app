import React from "react";
import { NavLink } from "react-router-dom";
import { Home, PlusCircle, Search } from "lucide-react";

export default function BottomNav() {
  return (
    <nav className="bottomnav">
      <NavLink to="/home" className={({ isActive }) => (isActive ? "active" : "")}>
        <Home size={20} />
        Home
      </NavLink>
      <NavLink to="/capture" className={({ isActive }) => (isActive ? "active" : "")}>
        <PlusCircle size={20} />
        Add product
      </NavLink>
      <NavLink to="/buyer" className={({ isActive }) => (isActive ? "active" : "")}>
        <Search size={20} />
        Browse
      </NavLink>
    </nav>
  );
}
