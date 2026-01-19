import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { 
  LayoutDashboard, 
  CheckSquare, 
  Trello,
  Calendar, 
  Settings, 
  ChevronRight,
  Plus,
  X
} from 'lucide-react';
import { clsx } from 'clsx';

import { getInitials } from '../../utils/userUtils';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard' },
  { name: 'Tasks', icon: CheckSquare, path: '/tasks' },
  { name: 'Board', icon: Trello, path: '/board' },
  { name: 'Calendar', icon: Calendar, path: '/calendar' },
  { name: 'Settings', icon: Settings, path: '/settings' },
];

export default function Sidebar({ isOpen, onClose }) {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}

      <aside className={clsx(
        "fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 flex flex-col transition-transform duration-300 transform lg:translate-x-0 lg:static lg:inset-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-blue-600">
            <LayoutDashboard className="h-9 w-9" />
            <span className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">GrindZen</span>
          </div>
          <button 
            onClick={onClose}
            className="lg:hidden p-2 text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <div className="mb-4">
            <p className="px-3 text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Menu
            </p>
            {navItems.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && onClose()}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center px-3 py-3 text-base font-medium rounded-lg transition-all duration-200 group',
                    isActive
                      ? 'bg-blue-50 text-blue-700 translate-x-1'
                      : 'text-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 hover:translate-x-1'
                  )
                }
              >
                <item.icon className="mr-3 h-6 w-6 flex-shrink-0" />
                {item.name}
              </NavLink>
            ))}
          </div>

        </nav>

        <div className="p-4 border-t border-gray-200 dark:border-gray-800">
          <NavLink 
            to="/settings"
            onClick={() => window.innerWidth < 1024 && onClose()}
            className={({ isActive }) => clsx(
                "block bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-gray-800 hover:translate-x-1 group",
                isActive && "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-gray-900 translate-x-1"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center overflow-hidden">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold transition-transform group-hover:scale-110 overflow-hidden border-2 border-white dark:border-gray-700 shadow-sm">
                      {user?.profilePhoto ? (
                        <img src={user.profilePhoto} alt={user.username} className="h-full w-full object-cover" />
                      ) : (
                        getInitials(user?.username)
                      )}
                  </div>
                  <div className="ml-3 overflow-hidden text-left">
                      <p className="text-sm font-bold text-gray-900 dark:text-white truncate">{user?.username || 'Guest'}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 truncate">Workspace Owner</p>
                  </div>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400 flex-shrink-0 transition-transform group-hover:translate-x-1" />
            </div>
          </NavLink>
        </div>
      </aside>
    </>
  );
}
