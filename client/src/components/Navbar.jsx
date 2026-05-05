import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="text-xl font-bold text-blue-600">
        TaskManager
      </Link>
      <div className="flex items-center gap-4">
        <span className={`text-xs font-medium px-3 py-1 rounded-full ${
          user?.role === 'admin'
            ? 'bg-purple-100 text-purple-700'
            : 'bg-green-100 text-green-700'
        }`}>
          {user?.role}
        </span>
        <span className="text-sm text-gray-700 font-medium">{user?.name}</span>
        <button
          onClick={logout}
          className="text-sm text-red-500 hover:text-red-700 font-medium transition"
        >
          Logout
        </button>
      </div>
    </nav>
  );
};

export default Navbar;