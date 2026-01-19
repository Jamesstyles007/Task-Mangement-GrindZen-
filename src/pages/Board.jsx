import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { getTasks, updateTaskStatus, deleteTask } from '../features/tasks/taskSlice';
import { 
  MoreHorizontal, 
  Plus, 
  MessageSquare, 
  Paperclip,
  Clock,
  User as UserIcon,
  Trash2,
  Edit2
} from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../components/ui/Button';
import TaskDetail from '../components/tasks/TaskDetail';

import { getInitials } from '../utils/userUtils';

export default function Board() {
  const dispatch = useDispatch();
  const { tasks, isLoading } = useSelector((state) => state.tasks);
  const { user } = useSelector((state) => state.auth);
  const { currentProject } = useSelector((state) => state.projects);
  
  const [columns, setColumns] = useState([
    { id: 'To Do', name: 'To Do', baseColor: 'gray' },
    { id: 'In Progress', name: 'In Progress', baseColor: 'blue' },
    { id: 'Blocked', name: 'Blocked', baseColor: 'red' },
    { id: 'Completed', name: 'Completed', baseColor: 'green' },
  ]);

  const [draggedTaskId, setDraggedTaskId] = useState(null);
  const [selectedTask, setSelectedTask] = useState(null);
  const [activeMenuTaskId, setActiveMenuTaskId] = useState(null);
  
  // Inline Add Form States
  const [activeAddColumns, setActiveAddColumns] = useState({}); // { columnId: boolean }
  const [newTaskTitles, setNewTaskTitles] = useState({}); // { columnId: string }

  useEffect(() => {
    dispatch(getTasks());
  }, [dispatch]);

  const handleTaskClick = (task) => {
    setSelectedTask(task);
    setActiveMenuTaskId(null);
  };

  const handleDeleteTask = (e, taskId) => {
      e.stopPropagation();
      if (window.confirm('Are you sure you want to delete this task?')) {
          dispatch(deleteTask(taskId));
      }
      setActiveMenuTaskId(null);
  };

  const handleAddTask = (e, columnId) => {
    e.preventDefault();
    const title = newTaskTitles[columnId];
    if (!title?.trim()) return;

    dispatch(createTask({
        title: title,
        status: columnId,
        project: currentProject?._id,
        workspace: currentProject?.workspace?._id
    }));

    setNewTaskTitles(prev => ({ ...prev, [columnId]: '' }));
    // Optional: keep it open or close it? usually keep open for rapid entry, but previous behavior closed it.
    // Let's close it to act like "Done". Or better, just clear title.
    // User asked "make add option for all boards", implying availability.
    // Let's clear title but maybe keep open? Or close?
    // Previous code: setAddingTaskInColumn(null). So it closed.
    // I will close it to be consistent, but user can open multiple.
    setActiveAddColumns(prev => ({ ...prev, [columnId]: false }));
  };

  const toggleAddColumn = (columnId, isOpen) => {
      setActiveAddColumns(prev => ({ ...prev, [columnId]: isOpen }));
      if (!isOpen) {
          // Clear draft when closing?
          setNewTaskTitles(prev => ({ ...prev, [columnId]: '' }));
      }
  };


  const handleDragStart = (e, taskId) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData('taskId', taskId);
    e.target.style.opacity = '0.5';
  };

  const handleDragEnd = (e) => {
    e.target.style.opacity = '1';
    setDraggedTaskId(null);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e, status) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('taskId');
    if (taskId) {
      dispatch(updateTaskStatus({ id: taskId, status }));
    }
  };

  return (
    <div className="h-full md:h-[calc(100vh-12rem)] flex flex-col space-y-6 overflow-hidden">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Project Board</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Drag and drop tasks to manage your workflow.</p>
        </div>
      </div>

      <div className="flex-1 flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory custom-scrollbar">
        {columns.map(column => (
          <div 
            key={column.id}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, column.id)}
            className="flex-shrink-0 w-[calc(100vw-4.5rem)] sm:w-72 md:w-80 flex flex-col snap-center"
          >
            <div className="flex items-center justify-between mb-4 px-1">
                <div className="flex items-center space-x-2">
                    <h3 className="font-semibold text-gray-700 dark:text-gray-300">{column.name}</h3>
                    <span className="bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {tasks.filter(t => t.status === column.id).length}
                    </span>
                </div>
            </div>

            <div className={clsx(
                "flex-1 rounded-xl p-3 space-y-4 border-2 border-transparent transition-colors overflow-y-auto min-h-[100px]",
                column.baseColor === 'gray' ? 'bg-gray-100 dark:bg-gray-900/50' : 
                column.baseColor === 'blue' ? 'bg-blue-50 dark:bg-blue-900/10' :
                column.baseColor === 'red' ? 'bg-red-50 dark:bg-red-900/10' :
                column.baseColor === 'green' ? 'bg-green-50 dark:bg-green-900/10' :
                `bg-${column.baseColor}-50 dark:bg-${column.baseColor}-900/10`,
                draggedTaskId && "border-dashed border-gray-300 dark:border-gray-700"
            )}>
              {tasks.filter(t => t.status === column.id).map(task => (
                <div
                  key={task._id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, task._id)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleTaskClick(task)}
                  className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-sm border border-gray-100 dark:border-gray-700 cursor-grab active:cursor-grabbing hover:shadow-lg hover:-translate-y-1 transition-all duration-200 group"
                >
                  <div className="flex justify-between items-start mb-2">
                     <span className={clsx(
                         "text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded",
                         task.priority === 'Urgent' ? "bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400" : 
                         task.priority === 'High' ? "bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400" : 
                         task.priority === 'Medium' ? "bg-yellow-50 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400" :
                         "bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400"
                     )}>
                        {task.priority || 'Medium'}
                    </span>
                    <div className="relative">
                        <button 
                            className="text-gray-400 hover:text-gray-600 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                            onClick={(e) => {
                                e.stopPropagation();
                                setActiveMenuTaskId(activeMenuTaskId === task._id ? null : task._id);
                            }}
                        >
                            <MoreHorizontal className="h-4 w-4" />
                        </button>

                        {activeMenuTaskId === task._id && (
                            <div className="absolute right-0 top-6 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 overflow-hidden animate-in zoom-in-95 duration-200">
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleTaskClick(task);
                                    }}
                                    className="w-full text-left px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
                                >
                                    <Edit2 className="h-3.5 w-3.5" />
                                    Edit
                                </button>
                                <button
                                    onClick={(e) => handleDeleteTask(e, task._id)}
                                    className="w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2"
                                >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                  </div>
                  
                  <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-2 leading-snug">{task.title}</h4>
                  
                  <div className="flex items-center justify-end mt-4 pt-3 border-t border-gray-50 dark:border-gray-700">
                    <div className="flex items-center -space-x-1.5 overflow-hidden">
                        {task.assignees && task.assignees.length > 0 ? (
                            task.assignees.slice(0, 3).map((assignee, index) => (
                                assignee.profilePhoto ? (
                                    <img 
                                        key={index}
                                        src={assignee.profilePhoto} 
                                        alt={assignee.username} 
                                        className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800 object-cover" 
                                    />
                                ) : (
                                    <div key={index} className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-[8px] font-bold text-gray-600 dark:text-gray-400">
                                        {getInitials(assignee.username)}
                                    </div>
                                )
                            ))
                        ) : (
                            task.owner?.profilePhoto ? (
                                <img 
                                    src={task.owner.profilePhoto} 
                                    alt={task.owner.username} 
                                    className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800 object-cover" 
                                    title={`Owner: ${task.owner.username}`}
                                />
                            ) : (
                                <div className="inline-block h-6 w-6 rounded-full ring-2 ring-white dark:ring-gray-800 bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-[8px] font-bold text-gray-600 dark:text-gray-400" title={`Owner: ${task.owner?.username}`}>
                                    {getInitials(task.owner?.username)}
                                </div>
                            )
                        )}
                    </div>
                  </div>
                </div>
              ))}

               {activeAddColumns[column.id] ? (
                 <form onSubmit={(e) => handleAddTask(e, column.id)} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-sm border border-blue-200 dark:border-blue-900/50 animate-in fade-in slide-in-from-top-2 duration-200">
                    <textarea
                        autoFocus
                        className="w-full text-sm border-none focus:ring-0 p-0 mb-3 resize-none text-gray-900 dark:text-white bg-transparent placeholder-gray-400 dark:placeholder-gray-500 min-h-[60px]"
                        placeholder="What needs to be done?"
                        value={newTaskTitles[column.id] || ''}
                        onChange={(e) => setNewTaskTitles(prev => ({ ...prev, [column.id]: e.target.value }))}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleAddTask(e, column.id);
                            }
                            if (e.key === 'Escape') toggleAddColumn(column.id, false);
                        }}
                    />
                    <div className="flex items-center space-x-2">
                        <Button size="sm" type="submit">Add</Button>
                        <Button size="sm" variant="ghost" type="button" onClick={() => toggleAddColumn(column.id, false)}>Cancel</Button>
                    </div>
                </form>
               ) : (
                <button 
                  onClick={() => toggleAddColumn(column.id, true)}
                  className="w-full py-2 flex items-center justify-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white dark:hover:bg-gray-800 rounded-lg border-2 border-transparent hover:border-blue-100 dark:hover:border-blue-900/30 transition-all border-dashed hover:shadow-sm hover:-translate-y-0.5 duration-200"
                >
                  <Plus className="h-4 w-4 mr-1.5" />
                  Add Task
                </button>
              )}
            </div>
          </div>
        ))}

      </div>

      {selectedTask && (
        <TaskDetail 
            task={selectedTask} 
            onClose={() => setSelectedTask(null)} 
            onUpdate={() => dispatch(getTasks())}
        />
      )}
    </div>
  );
}
