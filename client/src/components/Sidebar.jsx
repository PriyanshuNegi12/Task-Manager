import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: '🏠 Dashboard' },
  { to: '/projects', label: '📁 Projects' },
  { to: '/my-tasks', label: '✅ My Tasks' },
];

const Sidebar = () => {
  return (
    <aside className="w-56 min-h-screen bg-gray-50 border-r border-gray-200 p-4">
      <ul className="space-y-1">
        {links.map((link) => (
          <li key={link.to}>
            <NavLink
              to={link.to}
              end
              className={({ isActive }) =>
                `block px-4 py-2 rounded-lg text-sm font-medium transition ${
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`
              }
            >
              {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </aside>
  );
};

export default Sidebar;