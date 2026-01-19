import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getTasks, createTask, updateTaskStatus, updateTask, deleteTask } from '../features/tasks/taskSlice';
import { 
  Plus, 
  Search, 
  Filter, 
  MoreHorizontal,
  Clock,
  CheckCircle2,
  Calendar as CalendarIcon,
  CheckSquare,
  Edit2,
  Trash2
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { clsx } from 'clsx';

export default function Tasks() {
  const dispatch = useDispatch();
  const { tasks, isLoading } = useSelector((state) => state.tasks);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState(null);

  const [newTask, setNewTask] = useState({
    title: '',
    priority: 'Medium',
    status: 'To Do',
    dueDate: ''
  });


  useEffect(() => {
    dispatch(getTasks());
  }, [dispatch]);

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!newTask.title) return;

    if (editingTaskId) {
        dispatch(updateTask({ id: editingTaskId, data: newTask }));
        setEditingTaskId(null);
    } else {
        dispatch(createTask(newTask));
    }

    setNewTask({ title: '', priority: 'Medium', status: 'To Do', dueDate: '' });
    setShowAddForm(false);
  };

  const handleEditClick = (task) => {
    setNewTask({
        title: task.title,
        priority: task.priority || 'Medium',
        status: task.status || 'To Do',
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : ''
    });
    setEditingTaskId(task._id);
    setShowAddForm(true);
    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteClick = (taskId) => {
      // Basic confirmation
      if (window.confirm('Are you sure you want to delete this task?')) {
          dispatch(deleteTask(taskId));
      }
  };

  const toggleStatus = (id, currentStatus) => {
    const nextStatus = currentStatus === 'Completed' ? 'To Do' : 'Completed';
    dispatch(updateTaskStatus({ id, status: nextStatus }));
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'No date';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Task Management</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Organize and track your solo project progress.</p>
        </div>
        <Button onClick={() => {
          setEditingTaskId(null);
          setNewTask({ title: '', priority: 'Medium', status: 'To Do', dueDate: '' });
          setShowAddForm(true);
        }} className="flex items-center shadow-lg hover:scale-105 transition-transform">
          <Plus className="h-4 w-4 mr-2" />
          Add Task
        </Button>
      </div>

      {/* Inline Add Form */}
      {showAddForm && (
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border-2 border-blue-100 dark:border-blue-900/30 shadow-xl animate-in fade-in slide-in-from-top-4">
          <form onSubmit={handleCreateTask} className="space-y-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input 
                  label="What needs to be done?"
                  placeholder="e.g. Design system overhaul..."
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  required
                />
              </div>
              <div className="w-full md:w-32">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                <select 
                  className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                  value={newTask.status}
                  onChange={(e) => setNewTask({ ...newTask, status: e.target.value })}
                >
                  <option value="To Do">To Do</option>
                  <option value="In Progress">In Process</option>
                  <option value="Blocked">Blocked</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>
              <div className="w-full md:w-48">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
                <select 
                  className="w-full p-2 border border-gray-300 dark:border-gray-700 rounded-md bg-white dark:bg-gray-800 text-sm outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-white"
                  value={newTask.priority}
                  onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div className="w-full md:w-48">
                <Input 
                  label="Deadline"
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2 border-t border-gray-50 dark:border-gray-800">
              <Button variant="outline" onClick={() => setShowAddForm(false)}>Cancel</Button>
              <Button type="submit" className="px-8">{editingTaskId ? 'Update Task' : 'Create Task'}</Button>
            </div>
          </form>
        </div>
      )}

      {/* Task List */}
      <div className="bg-white dark:bg-gray-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Task Details</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden sm:table-cell text-center">Priority</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider hidden md:table-cell text-center">Deadline</th>
                <th className="px-6 py-4 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-20 text-center text-gray-400 dark:text-gray-500 font-medium bg-gray-50/50 dark:bg-gray-900/50">
                    <div className="flex flex-col items-center">
                        <CheckSquare className="h-12 w-12 mb-3 text-gray-300 dark:text-gray-700" />
                        <p>No active tasks. Time to start something new!</p>
                        <Button variant="outline" className="mt-4" onClick={() => setShowAddForm(true)}>Add your first task</Button>
                    </div>
                  </td>
                </tr>
              ) : (
                tasks.map((task) => (
                  <tr key={task._id} className="hover:bg-gray-50/80 dark:hover:bg-gray-800/80 transition-colors group">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={clsx(
                        "px-2.5 py-1 rounded text-xs font-bold uppercase tracking-wide border",
                        task.status === 'Completed' ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800" :
                        task.status === 'Blocked' ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800" :
                        task.status === 'In Progress' ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800" :
                        "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-gray-200 dark:border-gray-700"
                      )}>
                        {task.status || 'To Do'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className={clsx(
                          "text-sm font-semibold text-gray-900 dark:text-gray-100",
                          task.status === 'Completed' && "line-through text-gray-400 dark:text-gray-600"
                        )}>
                          {task.title}
                        </p>
                        <div className="flex items-center mt-1 sm:hidden gap-2">
                           <span className="text-[10px] bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-1.5 py-0.5 rounded uppercase font-bold tracking-wider">{task.priority}</span>
                           <span className="text-[10px] text-gray-400 flex items-center"><Clock className="h-3 w-3 mr-1" />{formatDate(task.dueDate)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden sm:table-cell text-center">
                      <span className={clsx(
                        "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest",
                        task.priority === 'Urgent' ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/30" : 
                        task.priority === 'High' ? "bg-orange-50 dark:bg-orange-900/20 text-orange-600 dark:text-orange-400 border border-orange-100 dark:border-orange-900/30" :
                        task.priority === 'Medium' ? "bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 border border-yellow-100 dark:border-yellow-900/30" : 
                        "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border border-green-100 dark:border-green-900/30"
                      )}>
                        {task.priority || 'Medium'}
                      </span>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell text-center">
                      <div className={clsx(
                        "flex items-center justify-center text-xs font-medium",
                        new Date(task.dueDate) < new Date() && task.status !== 'Completed' ? "text-red-500 animate-pulse" : "text-gray-500 dark:text-gray-400"
                      )}>
                        <CalendarIcon className="h-3.5 w-3.5 mr-1.5" />
                        {formatDate(task.dueDate)}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-1 opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleEditClick(task)}
                          title="Edit Task"
                          className="p-2 text-blue-500 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md transition-all outline-none"
                        >
                          <Edit2 className="h-5 w-5" />
                        </button>
                        <button 
                          onClick={() => handleDeleteClick(task._id)}
                          title="Delete Task"
                          className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-md transition-all outline-none"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
