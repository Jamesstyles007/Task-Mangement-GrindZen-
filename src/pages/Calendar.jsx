import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getTasks, createTask } from '../features/tasks/taskSlice';
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon,
  Plus,
  X,
  Type
} from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../components/ui/Button';

export default function Calendar() {
  const dispatch = useDispatch();
  const { tasks } = useSelector((state) => state.tasks);
  const { currentProject } = useSelector((state) => state.projects);
  const [currentDate, setCurrentDate] = useState(new Date());
  
  // Quick Add State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [status, setStatus] = useState('To Do');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    dispatch(getTasks());
  }, [dispatch]);

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1));

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const numDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const days = [];
  for (let i = 0; i < startDay; i++) {
    days.push(<div key={`empty-${i}`} className="h-32 border-b border-r border-gray-100 dark:border-gray-800 bg-gray-50/30 dark:bg-gray-900/10"></div>);
  }

  for (let day = 1; day <= numDays; day++) {
    const dateStr = new Date(year, month, day).toISOString().split('T')[0];
    const dayTasks = tasks.filter(task => {
        if (!task.dueDate) return false;
        return new Date(task.dueDate).toISOString().split('T')[0] === dateStr;
    });

    days.push(
      <div key={day} className="h-32 border-b border-r border-gray-100 dark:border-gray-800 p-2 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors relative group">
        <span className={clsx(
          "text-sm font-semibold",
          new Date().toDateString() === new Date(year, month, day).toDateString() 
            ? "bg-blue-600 text-white w-7 h-7 flex items-center justify-center rounded-full" 
            : "text-gray-700 dark:text-gray-300"
        )}>
          {day}
        </span>
        
        <div className="mt-2 space-y-1 overflow-y-auto max-h-20 no-scrollbar">
          {dayTasks.map(task => (
            <div 
              key={task._id} 
              className={clsx(
                "text-[10px] px-1.5 py-0.5 rounded truncate border",
                task.status === 'Completed' 
                  ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-100 dark:border-green-900/30" 
                  : "bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 border-blue-100 dark:border-blue-900/30"
              )}
            >
              {task.title}
            </div>
          ))}
        </div>

        <button 
          onClick={(e) => {
            e.stopPropagation();
            setSelectedDate(dateStr);
            setIsModalOpen(true);
          }}
          className="absolute bottom-2 right-2 p-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:border-blue-500 hover:text-blue-500"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    );
  }

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    setIsSubmitting(true);
    try {
        await dispatch(createTask({
            title: newTaskTitle,
            dueDate: selectedDate,
            project: currentProject?._id,
            status: status,
            priority: priority
        })).unwrap();

        setNewTaskTitle('');
        setPriority('Medium');
        setIsPriorityOpen(false);
        setStatus('To Do');
        setIsModalOpen(false);
        dispatch(getTasks());
    } catch (error) {
        console.error('Failed to create task:', error);
    } finally {
        setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar View</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Track your deadlines and timeline visually.</p>
        </div>
        <div className="flex items-center space-x-2">
            <div className="flex items-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-lg shadow-sm">
                <button onClick={prevMonth} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-r border-gray-200 dark:border-gray-800">
                    <ChevronLeft className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
                <div className="px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-300 min-w-32 text-center">
                    {monthNames[month]} {year}
                </div>
                <button onClick={nextMonth} className="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border-l border-gray-200 dark:border-gray-800">
                    <ChevronRight className="h-5 w-5 text-gray-600 dark:text-gray-400" />
                </button>
            </div>
            <Button variant="outline" className="hidden sm:flex" onClick={() => currentDate.toDateString() !== new Date().toDateString() && setCurrentDate(new Date())}>Today</Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden min-w-[800px]">
        <div className="grid grid-cols-7 border-b border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="py-3 text-center text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider border-r border-gray-200 dark:border-gray-800 last:border-r-0">
               {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 border-l border-gray-100 dark:border-gray-800">
          {days}
        </div>
      </div>

      {/* Quick Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => !isSubmitting && setIsModalOpen(false)} />
            <div className="relative bg-white dark:bg-gray-900 w-full max-w-md rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-800 animate-in zoom-in-95 duration-200">
                <form onSubmit={handleCreateTask}>
                    <div className="px-6 py-4 border-b border-gray-50 dark:border-gray-800 flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                            <div className="p-2 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
                                <Plus className="h-4 w-4" />
                            </div>
                            <h3 className="font-bold text-gray-900 dark:text-white">Quick Add Task</h3>
                        </div>
                        <button type="button" onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200">
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    <div className="p-6 space-y-4">
                        <div>
                            <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Task Title</label>
                            <div className="relative">
                                <Type className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                <input 
                                    autoFocus
                                    className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 transition-all placeholder-gray-400"
                                    placeholder="What needs to be done?"
                                    value={newTaskTitle}
                                    onChange={(e) => setNewTaskTitle(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Deadline</label>
                                <div className="flex items-center space-x-2 text-xs font-semibold text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 px-3 py-2.5 rounded-xl">
                                    <CalendarIcon className="h-3.5 w-3.5" />
                                    <span>{new Date(selectedDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                                </div>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Priority</label>
                                <div className="relative">
                                    <button
                                        type="button"
                                        onClick={() => setIsPriorityOpen(!isPriorityOpen)}
                                        className={clsx(
                                            "w-full text-left py-2.5 px-3 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors flex items-center justify-between",
                                            priority === 'Low' && "bg-green-50 text-green-700 border border-green-200",
                                            priority === 'Medium' && "bg-yellow-50 text-yellow-700 border border-yellow-200",
                                            priority === 'High' && "bg-orange-50 text-orange-700 border border-orange-200",
                                            priority === 'Urgent' && "bg-red-50 text-red-700 border border-red-200"
                                        )}
                                    >
                                        <span>{priority}</span>
                                        <ChevronRight className={clsx("h-3 w-3 transition-transform", isPriorityOpen && "rotate-90")} />
                                    </button>
                                    
                                    {isPriorityOpen && (
                                        <>
                                            <div className="fixed inset-0 z-10" onClick={() => setIsPriorityOpen(false)} />
                                            <div className="absolute z-20 top-full left-0 mt-1 w-full bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-100 dark:border-gray-700 overflow-hidden">
                                                {['Low', 'Medium', 'High', 'Urgent'].map((p) => (
                                                    <button
                                                        key={p}
                                                        type="button"
                                                        onClick={() => {
                                                            setPriority(p);
                                                            setIsPriorityOpen(false);
                                                        }}
                                                        className={clsx(
                                                            "w-full text-left px-3 py-2 text-xs font-semibold transition-colors hover:brightness-95",
                                                            p === 'Low' && "bg-green-50 text-green-700 hover:bg-green-100",
                                                            p === 'Medium' && "bg-yellow-50 text-yellow-700 hover:bg-yellow-100",
                                                            p === 'High' && "bg-orange-50 text-orange-700 hover:bg-orange-100",
                                                            p === 'Urgent' && "bg-red-50 text-red-700 hover:bg-red-100"
                                                        )}
                                                    >
                                                        {p}
                                                    </button>
                                                ))}
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div>
                             <label className="block text-[10px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-widest mb-2">Status</label>
                             <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="w-full bg-gray-50 dark:bg-gray-800 border-none rounded-xl py-2.5 px-3 text-xs font-semibold text-gray-700 dark:text-gray-300 focus:ring-2 focus:ring-blue-500"
                             >
                                <option value="To Do">To Do</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Blocked">Blocked</option>
                                <option value="Completed">Completed</option>
                             </select>
                        </div>
                    </div>

                    <div className="px-6 py-4 bg-gray-50/50 dark:bg-gray-800/50 border-t border-gray-50 dark:border-gray-800 flex justify-end space-x-2">
                        <Button variant="ghost" type="button" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>Cancel</Button>
                        <Button type="submit" disabled={isSubmitting || !newTaskTitle.trim()}>
                            {isSubmitting ? 'Creating...' : 'Create Task'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}
