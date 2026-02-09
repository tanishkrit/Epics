import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, UserCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
  const { user, firebaseUser, logoutUser } = useContext(AuthContext);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);

  const displayName =
    user?.username ||
    firebaseUser?.displayName ||
    firebaseUser?.email?.split('@')[0] ||
    'User';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  const navLinks = [
    { to: '/#home', label: 'Home' },
    { to: '/#features', label: 'Features' },
    { to: '/#contact', label: 'Contact' },
  ];

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md shadow-lg border-b border-slate-200'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 flex items-center justify-center shadow-md group-hover:shadow-indigo-300 transition-shadow">
              <span className="text-white font-extrabold text-sm">H</span>
            </div>
            <span
              className={`text-xl font-extrabold tracking-tight transition-colors ${
                scrolled ? 'text-slate-900' : 'text-white'
              }`}
            >
              Hostel<span className="text-indigo-500">CMS</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.to}
                className={`text-sm font-medium transition-colors hover:text-indigo-500 ${
                  scrolled ? 'text-slate-600' : 'text-slate-200'
                }`}
              >
                {link.label}
              </a>
            ))}
          </div>

          {/* Desktop Auth */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <>
                <span
                  className={`text-sm font-medium ${
                    scrolled ? 'text-slate-700' : 'text-white'
                  }`}
                >
                  Hi, {displayName}
                </span>
                <div className="relative" ref={profileRef}>
                  <button
                    onClick={() => setProfileOpen((open) => !open)}
                    className={`p-2 rounded-full border transition-colors cursor-pointer ${
                      scrolled
                        ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                        : 'border-white/30 text-white hover:bg-white/10'
                    }`}
                    aria-label="Profile menu"
                  >
                    <UserCircle2 size={20} />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white shadow-xl border border-slate-200 overflow-hidden">
                      <button
                        className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
                      >
                        Profile
                      </button>
                      <button
                        className="w-full text-left px-4 py-3 text-sm text-slate-700 hover:bg-slate-100"
                      >
                        Settings
                      </button>
                      <button
                        onClick={logoutUser}
                        className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50"
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className={`px-4 py-2 text-sm font-semibold rounded-lg border transition-colors ${
                    scrolled
                      ? 'border-slate-300 text-slate-700 hover:bg-slate-100'
                      : 'border-white/30 text-white hover:bg-white/10'
                  }`}
                >
                  Login
                </Link>
                <Link
                  to="/register/student"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 shadow-md hover:shadow-lg transition-all"
                >
                  Register Student
                </Link>
              </>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className={`md:hidden p-2 rounded-lg transition-colors cursor-pointer ${
              scrolled
                ? 'text-slate-700 hover:bg-slate-100'
                : 'text-white hover:bg-white/10'
            }`}
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-white border-t border-slate-200 shadow-xl overflow-hidden"
          >
            <div className="px-4 py-4 space-y-2">
              {navLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.to}
                  onClick={() => setMobileOpen(false)}
                  className="block px-4 py-3 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  {link.label}
                </a>
              ))}
              <hr className="border-slate-200 my-2" />
              {user ? (
                <>
                  <div className="px-4 py-2 text-sm text-slate-500">
                    Signed in as <strong>{displayName}</strong>
                  </div>
                  <button
                    onClick={() => {
                      logoutUser();
                      setMobileOpen(false);
                    }}
                    className="w-full px-4 py-3 rounded-lg text-sm font-semibold text-red-600 hover:bg-red-50 transition-colors text-left cursor-pointer"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-2">
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-semibold text-slate-700 border border-slate-300 hover:bg-slate-100 transition-colors text-center"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register/student"
                    onClick={() => setMobileOpen(false)}
                    className="px-4 py-3 rounded-lg text-sm font-semibold bg-indigo-600 text-white hover:bg-indigo-700 transition-colors text-center"
                  >
                    Register Student
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
