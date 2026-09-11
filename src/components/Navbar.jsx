import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { FiMenu, FiX, FiMap, FiList, FiPlus, FiUser, FiLogOut, FiMoon, FiSun } from 'react-icons/fi';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';

const Navbar = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdown, setProfileDropdown] = useState(false);
  const profileRef = useRef(null);
  const navigate = useNavigate();

  // Close profile dropdown when clicking outside of it
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);


  const handleLogout = async () => {
    const result = await logout();
    if (result.success) {
      navigate('/');
    }
  };

  const publicLinks = [
    { name: 'Home', path: '/' },
    { name: 'Noise Reports', path: '/reports' },
    { name: 'Noise Map', path: '/noise-map' },
  ];

  const privateLinks = [
    { name: 'All Reports', path: '/reports', icon: FiList },
    { name: 'Add Report', path: '/add-report', icon: FiPlus },
    { name: 'My Reports', path: '/my-reports', icon: FiList },
    { name: 'Noise Log', path: '/my-noise-log', icon: FiList },
    { name: 'Noise Map', path: '/noise-map', icon: FiMap },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-secondary-500 rounded-lg flex items-center justify-center">
              <FiMap className="text-white text-xl" />
            </div>
            <span className="text-xl font-display font-bold text-gray-900 dark:text-white">
              ZoneShield
            </span>
          </Link>

          {/* Desktop Navigation */}
          {!isAuthenticated ? (
            <div className="hidden md:flex items-center space-x-6">
              {publicLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400 transition-colors"
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/login"
                className="text-primary-500 dark:text-primary-400 hover:text-primary-600 dark:hover:text-primary-300 transition-colors"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
              >
                Register
              </Link>
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <FiSun className="text-yellow-400" /> : <FiMoon className="text-gray-600" />}
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center space-x-6">
              {privateLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className="text-gray-600 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400 transition-colors flex items-center space-x-1"
                >
                  {link.icon && <link.icon className="text-sm" />}
                  <span>{link.name}</span>
                </Link>
              ))}
              <button
                onClick={toggleTheme}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                aria-label="Toggle theme"
              >
                {isDark ? <FiSun className="text-yellow-400" /> : <FiMoon className="text-gray-600" />}
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setProfileDropdown(!profileDropdown)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                >
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                      <span className="text-white font-medium text-sm">
                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                      </span>
                    </div>
                  )}
                  <span className="text-gray-700 dark:text-gray-300">{user?.name}</span>
                </button>

                {profileDropdown && (
                  <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                      <p className="font-medium text-gray-900 dark:text-white">{user?.name}</p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
                    </div>
                    <div className="py-2">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        onClick={() => setProfileDropdown(false)}
                      >
                        Profile
                      </Link>
                      <button
                        onClick={() => {
                          setProfileDropdown(false);
                          handleLogout();
                        }}
                        className="w-full text-left px-4 py-2 text-critical-600 dark:text-critical-400 hover:bg-critical-50 dark:hover:bg-critical-900/20 transition-colors flex items-center space-x-2"
                      >
                        <FiLogOut />
                        <span>Logout</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? (
              <FiX className="text-gray-600 dark:text-gray-300" />
            ) : (
              <FiMenu className="text-gray-600 dark:text-gray-300" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
          <div className="px-4 py-4 space-y-3">
            {/* Theme toggle (desktop toggle is hidden on mobile) */}
            <button
              onClick={toggleTheme}
              className="flex items-center space-x-2 py-2 text-gray-600 dark:text-gray-300 w-full"
            >
              {isDark ? <FiSun className="text-yellow-400" /> : <FiMoon />}
              <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            {!isAuthenticated ? (
              <>
                {publicLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="block py-2 text-gray-600 dark:text-gray-300 hover:text-primary-500 dark:hover:text-primary-400"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
                <div className="pt-3 border-t border-gray-200 dark:border-gray-800 space-y-2">
                  <Link
                    to="/login"
                    className="block py-2 text-primary-500 dark:text-primary-400"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="block py-2 px-4 bg-primary-500 text-white rounded-lg text-center"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    Register
                  </Link>
                </div>
              </>
            ) : (
              <>
                {privateLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className="flex items-center space-x-2 py-2 text-gray-600 dark:text-gray-300"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {link.icon && <link.icon />}
                    <span>{link.name}</span>
                  </Link>
                ))}
                <div className="pt-3 border-t border-gray-200 dark:border-gray-800 space-y-2">
                  <Link
                    to="/profile"
                    className="flex items-center space-x-2 py-2 text-gray-600 dark:text-gray-300"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <FiUser />
                    <span>Profile</span>
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="flex items-center space-x-2 py-2 text-critical-600 dark:text-critical-400 w-full"
                  >
                    <FiLogOut />
                    <span>Logout</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
