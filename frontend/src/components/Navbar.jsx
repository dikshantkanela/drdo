import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import logo from "../assets/drdo-seeklogo.png";
import { LogOut, User, ChevronDown } from "lucide-react";
import { useAuth } from "../AuthContext.jsx";

export default function Navbar() {
  const [active, setActive] = useState("home");
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const links = [
    { name: "Home", path: "/", key: "home", active: true },
    { name: "About", path: "/about", key: "about", active: true },
    { name: "Projects", path: "/projects", key: "projects", active: true, protected: true },
    { name: "Contact", path: "mailto:hrd.sspl@gov.in", key: "contact", active: false },
  ];

  const handleLogout = () => {
    logout();
    setShowUserMenu(false);
    navigate('/');
  };

  return (
    <nav className="w-full bg-gray-900 text-white shadow-md relative z-50">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" onClick={() => setActive("home")}>
          <img className="w-12 hover:scale-110 transition-transform duration-200" src={logo} alt="DRDO Logo" />
        </Link>

        {/* Navigation Links */}
        <ul className="flex space-x-8 text-lg">
          {links.map((link) => {
            // Hide protected routes if not authenticated
            if (link.protected && !isAuthenticated) {
              return null;
            }

            return (
              <li key={link.key}>
                {link.active ? (
                  <Link
                    to={link.path}
                    onClick={() => setActive(link.key)}
                    className={`relative cursor-pointer transition duration-200 hover:text-blue-400
                      after:content-[''] after:absolute after:left-0 after:-bottom-1 
                      after:h-[2px] after:bg-blue-400 after:transition-all after:duration-300
                      ${active === link.key ? "text-blue-400 after:w-full" : "after:w-0 hover:after:w-full"}`}
                  >
                    {link.name}
                  </Link>
                ) : (
                  <a href={link.path} className="hover:text-blue-400 transition duration-200">
                    {link.name}
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        {/* Auth Section */}
        <div className="flex items-center space-x-4">
          {isAuthenticated ? (
            // Authenticated User Menu
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg transition duration-200"
              >
                <User size={18} />
                <span className="font-medium">{user.username}</span>
                <ChevronDown 
                  size={16} 
                  className={`transform transition-transform duration-200 ${showUserMenu ? 'rotate-180' : ''}`} 
                />
              </button>

              {/* Dropdown Menu */}
              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2">
                  <div className="px-4 py-3 border-b border-gray-200">
                    <p className="text-sm font-medium text-gray-900">{user.username}</p>
                    <p className="text-xs text-gray-500 capitalize">
                      {user.department} • {user.role}
                    </p>
                  </div>
                  
                  <Link
                    to="/dashboard"
                    onClick={() => {
                      setShowUserMenu(false);
                      setActive("dashboard");
                    }}
                    className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 transition duration-200"
                  >
                    <User size={16} />
                    <span>Dashboard</span>
                  </Link>
                  
                  <button
                    onClick={handleLogout}
                    className="flex items-center space-x-2 px-4 py-2 text-red-600 hover:bg-red-50 transition duration-200 w-full text-left"
                  >
                    <LogOut size={16} />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            // Guest User Buttons
            <>
              <Link
                to="/login"
                className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg cursor-pointer transition duration-200"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg cursor-pointer transition duration-200"
              >
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Click outside to close dropdown */}
      {showUserMenu && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setShowUserMenu(false)}
        />
      )}
    </nav>
  );
}