import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getTasks } from '../features/tasks/taskSlice';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  TrendingUp,
  Calendar as CalendarIcon,
  ChevronRight,
  Zap,
  Target,
  ArrowUpRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { clsx } from 'clsx';
import MiniCalendar from '../components/dashboard/MiniCalendar';

export default function Dashboard() {
  const dispatch = useDispatch();
  const { tasks } = useSelector((state) => state.tasks);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(getTasks());
  }, [dispatch]);

  const upcomingTasks = tasks
    .filter(t => {
        if (!t.dueDate || t.status === 'Completed') return false;
        const due = new Date(t.dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Reset time to midnight for fair comparison
        // Fix: Use the day of the due date, not exact timestamp vs now
        // But due date from string is usually UTC midnight.
        // Let's just compare YYYY-MM-DD strings to be safe or ensure 'due' is treated as end of day?
        // Simple approach: Check if due date is today or future.
        const dueStr = new Date(t.dueDate).toISOString().split('T')[0];
        const todayStr = new Date().toISOString().split('T')[0];
        return dueStr >= todayStr;
    })
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);

  const activeTasksList = tasks
    .filter(t => t.status !== 'Completed')
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 5);

  // Dynamic Stats Calculations
  const totalTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === 'Completed').length;
  const inProgressTasks = tasks.filter(t => t.status === 'In Progress').length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  // Calculate Tasks Completed This Week (Velocity)
  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
  
  const completedThisWeek = tasks.filter(t => 
    t.status === 'Completed' && 
    new Date(t.updatedAt) >= oneWeekAgo
  ).length;

  const activeTasksCount = tasks.filter(t => t.status !== 'Completed').length;
  const circumference = 2 * Math.PI * 56;
  const strokeDashoffset = circumference - (completionRate / 100) * circumference;

  return (
    <div className="space-y-6 bg-gray-50 dark:bg-gray-950 min-h-screen">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400">Welcome back, {user?.username}!</p>
        </div>
        <div className="flex space-x-3">
             <Link to="/tasks">
                <button className="flex items-center text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-4 py-2 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                    Manage Tasks
                    <ChevronRight className="h-4 w-4 ml-1" />
                </button>
            </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {/* Productivity Score Ring */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col items-center justify-center transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
            <div className="relative h-32 w-32 mb-4">
               <svg className="h-full w-full transform -rotate-90">
                 <circle cx="64" cy="64" r="56" className="stroke-current text-gray-100 dark:text-gray-800" strokeWidth="12" fill="none" />
                 <circle 
                    cx="64" 
                    cy="64" 
                    r="56" 
                    className="stroke-current text-blue-500 transition-all duration-1000 ease-out" 
                    strokeWidth="12" 
                    fill="none" 
                    strokeDasharray={circumference} 
                    strokeDashoffset={strokeDashoffset} 
                    strokeLinecap="round" 
                 />
               </svg>
               <div className="absolute inset-0 flex items-center justify-center flex-col">
                 <span className="text-3xl font-bold text-gray-900 dark:text-white">{completionRate}%</span>
                 <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Productivity</span>
               </div>
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center">Your weekly efficiency score</p>
          </div>

        {/* Active Tasks */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
             <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                   <Target className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                </div>
             </div>
             <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{activeTasksCount}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Active Tasks</p>
             </div>
          </div>
        
        {/* Weekly Velocity */}
        <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
             <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                   <Zap className="h-6 w-6 text-purple-600 dark:text-purple-400" />
                </div>
             </div>
             <div>
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{completedTasks}</h3>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Tasks Completed</p>
             </div>
          </div>

        {/* Upcoming Deadlines */}
        {/* Mini Calendar */}
        <div className="h-full">
            <MiniCalendar tasks={tasks} />
        </div>
      </div>

      {/* Upcoming Deadlines Section */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Upcoming Deadlines</h3>
            <Link to="/calendar" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View Calendar</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {upcomingTasks.length > 0 ? upcomingTasks.map(task => (
                <div key={task._id} className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                        task.priority === 'Urgent' ? 'bg-red-500' : 
                        task.priority === 'High' ? 'bg-orange-500' : 
                        task.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500' 
                    }`} />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{task.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                             {(() => {
                                 const due = new Date(task.dueDate);
                                 const today = new Date();
                                 today.setHours(0, 0, 0, 0);
                                 const diffTime = due - today;
                                 const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
                                 
                                 if (diffDays === 0) return <span className="text-orange-600 font-bold">Due Today</span>;
                                 if (diffDays === 1) return <span className="text-blue-600 font-bold">Due Tomorrow</span>;
                                 if (diffDays < 0) return <span className="text-red-600 font-bold">Overdue</span>;
                                 return `Due in ${diffDays} days`;
                             })()}
                        </p>
                    </div>
                </div>
            )) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic col-span-3">No upcoming deadlines.</p>
            )}
        </div>
      </div>

      {/* Active Tasks Section */}
      <div className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 transition-all duration-200 hover:shadow-lg hover:-translate-y-1">
        <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Active Tasks</h3>
            <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-700 font-medium">View All</Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeTasksList.length > 0 ? activeTasksList.map(task => (
                <div key={task._id} className="flex items-center p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-100 dark:border-gray-800">
                    <div className={`w-3 h-3 rounded-full mr-3 ${
                        task.priority === 'High' ? 'bg-red-500' : 
                        task.priority === 'Medium' ? 'bg-yellow-500' : 'bg-green-500'
                    }`} />
                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{task.title}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                             {task.status}
                        </p>
                    </div>
                </div>
            )) : (
                <p className="text-sm text-gray-400 dark:text-gray-500 italic col-span-3">No active tasks.</p>
            )}
        </div>
      </div>
    </div>
  );
}
