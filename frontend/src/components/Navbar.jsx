import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { isLoggedIn, logout, user } = useAuth();
  const navigate = useNavigate();
  // console.log(user)
  const isAdmin = user?.is_staff || user?.is_superuser;
  // console.log(isAdmin)

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white shadow-lg sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <span className="text-3xl">🏆</span>
            <span className="text-xl font-extrabold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Tournament Arena
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-6">
            <Link
              to="/"
              className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
            >
              Tournaments
            </Link>

            {isLoggedIn && (
              <>
                <Link
                  to="/wallet/transactions"
                  className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  Wallet
                </Link>

                <Link
                  to="/my-rooms"
                  className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  My Rooms
                </Link>

                <Link
                  to="/my-invitations"
                  className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  Invitations
                </Link>

                <Link
                  to="/profile"
                  className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  Profile
                </Link>

                {isAdmin && (
                  <Link
                    to="/admin"
                    className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                  >
                    Admin
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-lg font-semibold hover:from-red-600 hover:to-pink-600 transition-all"
                >
                  Logout
                </button>
              </>
            )}

            {!isLoggedIn && (
              <>
                <Link
                  to="/login"
                  className="text-gray-700 hover:text-purple-600 font-medium transition-colors"
                >
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-2 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-all"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
