import React, { useState, useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Search, Bell, Menu, LogOut } from 'lucide-react';
import { logout } from '../../features/auth/authSlice';
import { getNotifications } from '../../features/notifications/notificationSlice';

export default function Navbar({ onMenuClick, onSearchClick }) {
  const dispatch = useDispatch();
  const { notifications, unreadCount } = useSelector((state) => state.notifications);
  const [showNotifications, setShowNotifications] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    dispatch(getNotifications());
    
    const handleClickOutside = (event) => {
        if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
            setShowNotifications(false);
        }
    };
    
    // Global Keyboard shortcut for search
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        onSearchClick();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dispatch, onSearchClick]);

  const onLogout = () => {
    dispatch(logout());
  };

  return (
    <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between px-4 lg:px-8 sticky top-0 z-50 transition-colors">
      <div className="flex-1 flex items-center">
        <button 
          onClick={onMenuClick}
          className="lg:hidden p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-md mr-2 outline-none"
        >
          <Menu className="h-6 w-6" />
        </button>
        <div className="max-w-md w-full relative hidden sm:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <div 
            onClick={onSearchClick}
            className="cursor-pointer flex items-center w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-500 dark:text-gray-400 hover:bg-white dark:hover:bg-gray-700 transition-all"
          >
             <span className="flex-1 text-sm">Search tasks, projects...</span>
             <kbd className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 text-xs font-mono font-medium text-gray-400 bg-gray-100 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded">
                <span className="text-xs">Ctrl</span>K
             </kbd>
          </div>
        </div>
      </div>

      <div className="flex items-center space-x-2 sm:space-x-4">
        <div className="relative" ref={dropdownRef}>
            <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 relative outline-none"
            >
                <Bell className="h-6 w-6" />
                {unreadCount > 0 && (
                    <span className="absolute top-2 right-2 block h-2 w-2 rounded-full bg-red-500 border-2 border-white dark:border-gray-900 animate-pulse"></span>
                )}
            </button>

            {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-gray-900 rounded-xl shadow-2xl border border-gray-100 dark:border-gray-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200 py-2">
                    <div className="px-4 py-2 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Notifications</h3>
                        {unreadCount > 0 && (
                            <button 
                                className="text-[10px] font-semibold text-blue-600 hover:text-blue-700"
                                onClick={() => {/* TODO: Implement mark all as read if we have an endpoint */}}
                            >
                                Mark all as read
                            </button>
                        )}
                    </div>
                    
                    <div className="max-h-[min(400px,70vh)] overflow-y-auto">
                        {notifications.length > 0 ? (
                            notifications.map(notification => (
                                <div 
                                    key={notification._id}
                                    onClick={() => dispatch(markAsRead(notification._id))}
                                    className={clsx(
                                        "px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer transition-colors border-b border-gray-50 dark:border-gray-800 last:border-0",
                                        !notification.isRead && "bg-blue-50/50 dark:bg-blue-900/10"
                                    )}
                                >
                                    <div className="flex space-x-3">
                                        <div className={clsx(
                                            "h-2 w-2 rounded-full mt-1.5 flex-shrink-0",
                                            !notification.isRead ? "bg-blue-500" : "bg-transparent"
                                        )} />
                                        <div>
                                            <p className="text-sm text-gray-800 dark:text-gray-200 leading-snug">{notification.message}</p>
                                            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-1">
                                                {new Date(notification.createdAt).toLocaleDateString(undefined, {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    hour: '2-digit',
                                                    minute: '2-digit'
                                                })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="py-12 px-4 flex flex-col items-center justify-center text-center">
                                <div className="h-12 w-12 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-3">
                                    <Bell className="h-6 w-6 text-gray-300 dark:text-gray-600" strokeWidth={1.5} />
                                </div>
                                <h4 className="text-sm font-semibold text-gray-900 dark:text-white leading-tight">All caught up!</h4>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-[200px]">
                                    You don't have any notifications at the moment.
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="px-4 py-2 border-t border-gray-50 dark:border-gray-800 text-center">
                        <button className="text-xs font-medium text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
                            Clear all
                        </button>
                    </div>
                </div>
            )}
        </div>

        <div className="h-8 w-px bg-gray-200 mx-1 sm:mx-2"></div>
        <button 
          onClick={onLogout}
          className="flex items-center space-x-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors outline-none"
        >
          <LogOut className="h-5 w-5" />
          <span className="text-sm font-medium hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}
