
import { useContext, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  const { user, dbUser, loading, logout } = useContext(AuthContext);

  const navigate = useNavigate();

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Destinations', path: '/destinations' },
    { name: 'Tour Packages', path: '/packages' },
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  // Get dashboard according to user role
  const role = dbUser?.role?.toLowerCase();

  const dashboard = {
    customer: {
      name: 'My Dashboard',
      path: '/profile'
    },
    employee: {
      name: 'Employee Dashboard',
      path: '/employee'
    },
    admin: {
      name: 'Admin Dashboard',
      path: '/admin'
    }
  };

  const userDashboard = dashboard[role];

  const handleLogout = async () => {
    try {
      await logout();
      setIsProfileOpen(false);
      setIsOpen(false);
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const ProfileMenu = () => (
    <div className="relative">

      <button
        onClick={() => setIsProfileOpen(!isProfileOpen)}
        className="flex items-center gap-2 rounded-full hover:bg-gray-100 p-1 transition"
      >
        <img
          src={user?.photoURL || "https://placehold.co/100x100?text=User"}
          alt="Profile"
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-full object-cover border-2 border-[#FF795B]"
        />

        <span className="text-sm font-semibold text-[#12304A]">
          {user?.displayName?.split(' ')[0] || 'Account'}
        </span>
      </button>

      {isProfileOpen && (
        <div className="absolute right-0 top-14 w-60 bg-white rounded-xl shadow-lg border border-gray-100 p-4 z-50">

          <p className="font-semibold text-[#12304A]">
            {user?.displayName || 'User'}
          </p>

          <p className="text-xs text-gray-500 break-all mt-1">
            {user?.email}
          </p>

          <p className="text-xs text-[#FF795B] font-semibold mt-2 capitalize">
            {role || 'Account'}
          </p>

          <hr className="my-3" />

          {userDashboard && (
            <Link
              to={userDashboard.path}
              onClick={() => setIsProfileOpen(false)}
              className="block text-sm font-medium text-[#12304A] hover:bg-gray-50 p-2 rounded-lg"
            >
              {userDashboard.name}
            </Link>
          )}

          <button
            onClick={handleLogout}
            className="w-full text-left text-sm font-medium text-red-500 hover:bg-red-50 p-2 rounded-lg mt-1"
          >
            Logout
          </button>

        </div>
      )}
    </div>
  );

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md shadow-sm">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="flex items-center justify-between h-16 md:h-20">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-xl font-bold text-[#12304A] tracking-tight">
              FaithWay
              <span className="ml-2 text-[#FF795B]">
                Travel Agency
              </span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">

            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors duration-200 hover:text-[#FF795B] ${
                    isActive ? 'text-[#FF795B]' : 'text-[#12304A]'
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}

            <Link
              to="/booking"
              className="btn-primary text-sm !py-2.5 !px-5"
            >
              Book Now
            </Link>

            {!loading && (
              user ? (
                dbUser ? (
                  <ProfileMenu />
                ) : (
                  <span className="text-sm text-gray-500">
                    Loading account...
                  </span>
                )
              ) : (
                <Link
                  to="/login"
                  className="btn-primary text-sm !py-2.5 !px-5"
                >
                  Login
                </Link>
              )
            )}

          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 rounded-lg text-[#12304A] hover:bg-gray-100 transition"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>

        </div>

        {/* Mobile Nav */}
        {isOpen && (
          <div className="md:hidden pb-4 border-t border-gray-100">
            <div className="flex flex-col gap-1 pt-3">

              {navLinks.map((link) => (
                <NavLink
                  key={link.path}
                  to={link.path}
                  onClick={() => setIsOpen(false)}
                  className={({ isActive }) =>
                    `px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#12304A]/5 text-[#FF795B]'
                        : 'text-[#12304A] hover:bg-gray-50'
                    }`
                  }
                >
                  {link.name}
                </NavLink>
              ))}

              <Link
                to="/booking"
                onClick={() => setIsOpen(false)}
                className="mt-2 btn-primary text-center text-sm"
              >
                Book Now
              </Link>

              {!loading && (
                user ? (
                  dbUser ? (
                    <div className="mt-3 px-3">
                      <ProfileMenu />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500 px-3 py-2">
                      Loading account...
                    </p>
                  )
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setIsOpen(false)}
                    className="mt-2 btn-primary text-center text-sm"
                  >
                    Login
                  </Link>
                )
              )}

            </div>
          </div>
        )}

      </nav>
    </header>
  );
};

export default Navbar;
