
import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, UserRound } from 'lucide-react';

import { useAuth } from '../../context/AuthContext';
import brandMark from '../../assets/rajbari-mark.svg';

// Main navigation links
const links = [
  { label: 'Home', path: '/' },
  { label: 'Our Story', path: '/about' },
  { label: 'Rooms', path: '/rooms' },
  { label: 'Dining', path: '/restaurant' },
  { label: 'Experiences', path: '/facilities' },
  { label: 'Gallery', path: '/gallery' },
  { label: 'Contact', path: '/contact' }
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const { user, demoAdmin, logout } = useAuth();

  const navigate = useNavigate();

  const isLoggedIn = Boolean(user || demoAdmin);
  const accountPath = demoAdmin ? '/admin' : '/dashboard';

  // Close mobile menu
  const closeMenu = () => {
    setOpen(false);
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await logout();
      closeMenu();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  // Shared navigation link styling
  const getNavLinkClass = ({ isActive }) => `
    text-[10px] font-bold uppercase tracking-[0.13em]
    transition-colors duration-200
    hover:text-[#e2c49b]
    ${isActive ? 'text-[#e2c49b]' : 'text-white'}
  `;

  return (
    <header className="absolute z-30 w-full border-b border-white/20 text-white">

      {/* Desktop Header */}
      <div className="
        mx-auto flex max-w-7xl items-center
        justify-between px-5 py-4 lg:px-10
      ">

        {/* Brand */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex items-center gap-3 font-display"
          aria-label="The Rajbari Kolkata - Home"
        >
          <img
            src={brandMark}
            alt=""
            className="h-10 w-10"
          />

          <span className="text-[21px] leading-none tracking-[0.08em]">
            THE <span className="text-[#e2c49b]">RAJBARI</span>

            <span className="
              mt-2 block font-sans
              text-[8px] tracking-[0.35em]
              text-white/75
            ">
              KOLKATA · HOTEL & SUITES
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-7 lg:flex">
          {links.map(({ label, path }) => (
            <NavLink
              key={path}
              to={path}
              className={getNavLinkClass}
            >
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Account Actions */}
        <div className="hidden items-center gap-4 md:flex">

          {isLoggedIn ? (
            <>
              <Link
                to={accountPath}
                className="
                  text-[10px] uppercase tracking-widest
                  transition-colors hover:text-[#e2c49b]
                "
              >
                My Account
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="
                  text-[10px] uppercase tracking-widest
                  transition-colors hover:text-[#e2c49b]
                "
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              aria-label="Sign in"
              className="transition-colors hover:text-[#e2c49b]"
            >
              <UserRound size={17} strokeWidth={1.6} />
            </Link>
          )}

          <Link
            to="/booking"
            className="
              border border-[#d9bb91]
              px-5 py-3
              text-[10px] font-bold uppercase tracking-[0.14em]
              text-[#e2c49b]
              transition-colors duration-200
              hover:bg-[#d9bb91] hover:text-[#292820]
            "
          >
            Book a Room
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          className="md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-navigation"
        >
          {open ? (
            <X size={23} strokeWidth={1.6} />
          ) : (
            <Menu size={23} strokeWidth={1.6} />
          )}
        </button>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div
          id="mobile-navigation"
          className="bg-[#292820] px-6 pb-7 md:hidden"
        >
          <nav className="flex flex-col gap-5 pt-3">

            {links.map(({ label, path }) => (
              <NavLink
                key={path}
                to={path}
                onClick={closeMenu}
                className={({ isActive }) => `
                  text-xs uppercase tracking-widest
                  transition-colors hover:text-[#e2c49b]
                  ${isActive ? 'text-[#e2c49b]' : 'text-white'}
                `}
              >
                {label}
              </NavLink>
            ))}

            <Link
              to="/booking"
              onClick={closeMenu}
              className="
                text-xs uppercase tracking-widest
                text-[#e2c49b]
              "
            >
              Book a Room
            </Link>

            {isLoggedIn ? (
              <>
                <Link
                  to={accountPath}
                  onClick={closeMenu}
                  className="text-xs uppercase tracking-widest"
                >
                  My Account
                </Link>

                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    text-left text-xs uppercase tracking-widest
                  "
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="text-xs uppercase tracking-widest"
              >
                Sign In
              </Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
