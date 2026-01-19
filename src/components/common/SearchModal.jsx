import React, { useState, useEffect, useRef } from 'react';
import { Search, X, CheckSquare, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function SearchModal({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ tasks: [] });
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen && inputRef.current) {
        setTimeout(() => inputRef.current.focus(), 50);
    }
  }, [isOpen]);

  const { tasks } = useSelector((state) => state.tasks);

  useEffect(() => {
    const handleSearch = () => {
        if (!query.trim()) {
            setResults({ tasks: [] });
            return;
        }

        setLoading(true);
        // Simulate network delay for UX or just instant
        setTimeout(() => {
            const lowerQuery = query.toLowerCase();
            const filteredTasks = tasks.filter(task => 
                task.title.toLowerCase().includes(lowerQuery) ||
                task.status.toLowerCase().includes(lowerQuery) ||
                task.priority.toLowerCase().includes(lowerQuery)
            );
            
            setResults({ tasks: filteredTasks });
            setLoading(false);
        }, 100);
    };

    const debounce = setTimeout(handleSearch, 300);
    return () => clearTimeout(debounce);
  }, [query, tasks]);

  // Handle escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
        if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  if (!isOpen) return null;

  const handleNavigate = (path) => {
      navigate(path);
      onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-24 px-4 sm:px-6">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-2xl bg-white rounded-xl shadow-2xl overflow-hidden ring-1 ring-black/5 transform transition-all animate-in fade-in zoom-in-95 duration-200">
        
        {/* Search Header */}
        <div className="relative flex items-center px-4 py-3 border-b border-gray-100">
            <Search className="h-5 w-5 text-gray-400" />
            <input
                ref={inputRef}
                type="text"
                className="flex-1 min-w-0 ml-3 bg-transparent border-0 focus:ring-0 text-gray-900 placeholder-gray-400 text-base"
                placeholder="Search tasks by title, status, or priority..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />
            <button 
                onClick={onClose}
                className="ml-3 p-1 text-gray-400 hover:text-gray-500 rounded-md bg-gray-50 border border-gray-200 text-xs font-mono px-2"
            >
                ESC
            </button>
        </div>

        {/* Results Body */}
        <div className="max-h-[60vh] overflow-y-auto p-2">
            {!query && (
                <div className="py-12 text-center text-sm text-gray-500">
                    Type to search across your workspace...
                </div>
            )}

            {query && !loading && 
             results.tasks.length === 0 && (
                <div className="py-12 text-center text-sm text-gray-500">
                    No results found for "<span className="font-semibold text-gray-900">{query}</span>"
                </div>
            )}

            {/* Tasks Section */}
            {results.tasks.length > 0 && (
                <div className="mb-4">
                    <h3 className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">Tasks</h3>
                    {results.tasks.map(task => (
                        <button 
                            key={task._id}
                            onClick={() => handleNavigate('/tasks')}
                            className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-lg group transition-colors"
                        >
                            <CheckSquare className="h-4 w-4 mr-3 text-blue-500" />
                            <span className="flex-1 text-left truncate">{task.title}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded ml-2 ${
                                task.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                            }`}>{task.status}</span>
                            <ChevronRight className="h-4 w-4 text-gray-300 opacity-0 group-hover:opacity-100 ml-2" />
                        </button>
                    ))}
                </div>
            )}

        </div>
      </div>
    </div>
  );
}
