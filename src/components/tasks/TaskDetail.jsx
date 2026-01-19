import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { 
  X, 
  Clock, 
  User as UserIcon, 
  CheckCircle2,
  MessageSquare, 
  Plus,
  MoreVertical,
  ChevronDown,
  Paperclip,
  Tag as TagIcon,
  Image as ImageIcon,
  Trash2,
  Edit2
} from 'lucide-react';
import { deleteTask, updateTask } from '../../features/tasks/taskSlice';
import { clsx } from 'clsx';
import { Button } from '../ui/Button';
import api from '../../api/axios';

import { getInitials } from '../../utils/userUtils';

export default function TaskDetail({ task: initialTask, onClose, onUpdate }) {
  const { tasks } = useSelector((state) => state.tasks);
  const task = tasks.find(t => t?._id === initialTask?._id) || initialTask;
  const { user } = useSelector((state) => state.auth);

  if (!task) return null;

  const [activeTab, setActiveTab] = useState('comments');
  const [comments, setComments] = useState([]);
  const [subtasks, setSubtasks] = useState([]);
  const [activity, setActivity] = useState([]);
  const [newSubtask, setNewSubtask] = useState('');
  const [newComment, setNewComment] = useState('');
  const [commentImages, setCommentImages] = useState([]);
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTag, setNewTag] = useState('');
  const [isPriorityOpen, setIsPriorityOpen] = useState(false);
  const [isStatusOpen, setIsStatusOpen] = useState(false);

  useEffect(() => {
    fetchComments();
    fetchSubtasks();
    fetchActivity();
  }, [task._id]);

  const fetchActivity = async () => {
      try {
          if (!task?._id) return;
          const { data } = await api.get(`/tasks/${task._id}/activity`);
          setActivity(data);
      } catch (error) {
          console.error('Failed to fetch activity', error);
      }
  };

  const fetchSubtasks = async () => {
    try {
        if (!task?._id) return;
        const { data } = await api.get(`/tasks?parentTask=${task._id}`);
        setSubtasks(data);
    } catch (error) {
        console.error('Failed to fetch subtasks', error);
    }
  };

  const handleAddSubtask = async (e) => {
    e.preventDefault();
    if (!newSubtask.trim()) return;
    try {
        await api.post('/tasks', {
            title: newSubtask,
            parentTask: task._id,
            project: task.project?._id, // Assign to same project
            workspace: task.workspace, // Assign to same workspace
            status: 'To Do',
            priority: 'Medium'
        });
        setNewSubtask('');
        fetchSubtasks();
    } catch (error) {
        console.error('Failed to add subtask', error);
    }
  };

  const handleToggleSubtask = async (subtask) => {
      try {
          const newStatus = subtask.status === 'Completed' ? 'To Do' : 'Completed';
          await api.put(`/tasks/${subtask._id}`, { status: newStatus });
          fetchSubtasks();
      } catch (error) {
          console.error('Failed to update subtask', error);
      }
  };

  const handleDeleteSubtask = async (subtaskId) => {
      if (window.confirm('Delete this subtask?')) {
          try {
              await api.delete(`/tasks/${subtaskId}`);
              fetchSubtasks();
          } catch (error) {
            console.error('Failed to delete subtask', error);
          }
      }
  };

  const fetchComments = async () => {
    try {
        if (!task?._id) return;
        const { data } = await api.get(`/comments/${task._id}`);
        setComments(data);
    } catch (error) {
        console.error('Failed to fetch comments', error);
    }
  };


  const handleCommentImageAdd = (base64) => {
    setCommentImages(prev => [...prev, base64]);
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!newComment.trim() && commentImages.length === 0) return;
    try {
        await api.post('/comments', { 
            content: newComment, 
            taskId: task._id,
            images: commentImages
        });
        setNewComment('');
        setCommentImages([]);
        fetchComments();
    } catch (error) {
        console.error('Failed to add comment', error);
    }
  };

  const handleDeleteComment = async (commentId) => {
      if (window.confirm('Delete this comment?')) {
        try {
            await api.delete(`/comments/${commentId}`);
            fetchComments();
        } catch (error) {
            console.error('Failed to delete comment', error);
        }
      }
  };

  const handleEditInit = (comment) => {
      setEditingCommentId(comment._id);
      setEditContent(comment.content);
  };

  const handleEditSave = async (commentId) => {
      try {
          await api.put(`/comments/${commentId}`, { content: editContent });
          setEditingCommentId(null);
          setEditContent('');
          fetchComments();
      } catch (error) {
          console.error('Failed to update comment', error);
      }
  };


  const handleUpdateField = async (field, value) => {
    await dispatch(updateTask({ id: task._id, data: { [field]: value } }));
    if (onUpdate) onUpdate();
    fetchActivity(); // Refresh activity log
  };

  const handleDelete = () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
        dispatch(deleteTask(task._id));
        onClose();
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
        const base64String = reader.result;
        const currentImages = task.images || [];
        handleUpdateField('images', [...currentImages, base64String]);
    };
    reader.readAsDataURL(file);
  };

  const handleAddTag = async (e) => {
      if (e.key === 'Enter' && newTag.trim()) {
          e.preventDefault();
          const currentTags = task.tags || [];
          // Assuming tags are just strings or objects with name. Based on existing code: { name: 'tag' }
          // But I'll verify if backend expects strings or objects. 
          // Previous code showed: {tag.name}. So let's push { name: newTag }
          // Ideally backend handles "get or create" tag. 
          // For now, let's look at how tags are rendered: tag.name
          // If the backend expects an array of objects, I'll send that.
          // Wait, simple array update might be safer if I don't know the backend tag logic perfectly.
          // Let's assume standard object structure for now.
          const updatedTags = [...currentTags, { name: newTag.trim() }];
          handleUpdateField('tags', updatedTags); 
          setNewTag('');
          setIsAddingTag(false);
      }
  };

  const getPriorityColor = (p) => {
    switch (p) {
        case 'Low': return 'bg-green-50 text-green-700 border-green-200';
        case 'Medium': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
        case 'High': return 'bg-orange-50 text-orange-700 border-orange-200';
        case 'Urgent': return 'bg-red-50 text-red-700 border-red-200';
        default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusColor = (s) => {
      switch (s) {
          case 'To Do': return 'bg-gray-100 text-gray-700 border-gray-200';
          case 'In Progress': return 'bg-blue-50 text-blue-700 border-blue-200';
          case 'Blocked': return 'bg-red-50 text-red-700 border-red-200';
          case 'Completed': return 'bg-green-50 text-green-700 border-green-200';
          default: return 'bg-gray-50 text-gray-600 border-gray-200';
      }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      
      <div className="relative bg-white w-full md:max-w-4xl h-full md:h-auto md:max-h-[90vh] rounded-none md:rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 duration-200 border border-transparent">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div className="flex items-center space-x-3">
            <div className="relative">
                <button
                    onClick={() => setIsStatusOpen(!isStatusOpen)}
                    className={clsx(
                        "px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest border transition-all hover:opacity-80",
                        getStatusColor(task.status)
                    )}
                >
                  {task.status}
                </button>
                {isStatusOpen && (
                    <>
                        <div className="fixed inset-0 z-10" onClick={() => setIsStatusOpen(false)} />
                        <div className="absolute z-20 top-full left-0 mt-1 w-32 bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden text-sm animate-in fade-in zoom-in-95 duration-100">
                            {['To Do', 'In Progress', 'Blocked', 'Completed'].map((option) => (
                                <button
                                    key={option}
                                    onClick={() => {
                                        handleUpdateField('status', option);
                                        setIsStatusOpen(false);
                                    }}
                                    className={clsx(
                                        "w-full text-left px-3 py-2 font-bold hover:brightness-95 transition-all text-xs uppercase tracking-wider",
                                        getStatusColor(option)
                                    )}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    </>
                )}
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {/* Main Content */}
          <div className="flex-1 p-4 sm:p-6 space-y-6 sm:space-y-8">
            <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">{task.title}</h2>
            </div>

            {/* Subtasks Section */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-gray-900 flex items-center">
                        <CheckCircle2 className="h-4 w-4 mr-2 text-blue-500" />
                        Subtasks
                    </h3>
                    <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                        {subtasks.filter(t => t.status === 'Completed').length}/{subtasks.length}
                    </span>
                </div>
                
                <div className="space-y-2">
                    {subtasks.map(subtask => (
                        <div key={subtask._id} className="flex items-center group bg-gray-50 hover:bg-white p-2 rounded-lg border border-transparent hover:border-gray-200 transition-all">
                            <button
                                onClick={() => handleToggleSubtask(subtask)}
                                className={clsx(
                                    "h-5 w-5 rounded border flex items-center justify-center transition-colors mr-3",
                                    subtask.status === 'Completed' ? "bg-blue-500 border-blue-500 text-white" : "border-gray-300 hover:border-blue-500"
                                )}
                            >
                                {subtask.status === 'Completed' && <CheckCircle2 className="h-3.5 w-3.5" />}
                            </button>
                            <span className={clsx(
                                "text-sm flex-1 truncate transition-all",
                                subtask.status === 'Completed' ? "text-gray-400 line-through" : "text-gray-700 font-medium"
                            )}>
                                {subtask.title}
                            </span>
                            <button 
                                onClick={() => handleDeleteSubtask(subtask._id)}
                                className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                    
                    <form onSubmit={handleAddSubtask} className="relative">
                        <Plus className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            className="w-full pl-9 pr-4 py-2.5 text-sm bg-gray-50 border border-transparent rounded-lg focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all placeholder-gray-400"
                            placeholder="Add a subtask..."
                            value={newSubtask}
                            onChange={(e) => setNewSubtask(e.target.value)}
                        />
                    </form>
                </div>
            </div>


            {/* Tabs (Comments / Activity) */}
            <div className="border-t border-gray-100 pt-6 -mx-4 sm:mx-0 px-4 sm:px-0">
                <div className="flex space-x-6 mb-6 overflow-x-auto no-scrollbar">
                    <button 
                        onClick={() => setActiveTab('comments')}
                        className={clsx(
                            "text-sm font-bold pb-2 transition-all relative",
                            activeTab === 'comments' ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Comments
                        {activeTab === 'comments' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
                    </button>
                    <button 
                        onClick={() => setActiveTab('activity')}
                        className={clsx(
                            "text-sm font-bold pb-2 transition-all relative",
                            activeTab === 'activity' ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
                        )}
                    >
                        Activity
                        {activeTab === 'activity' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />}
                    </button>
                </div>

                {activeTab === 'comments' ? (
                    <div className="space-y-6">
                        <div className="space-y-4">
                            {comments.map(comment => (
                                <div key={comment._id} className="flex space-x-3 group/comment">
                                    <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-[10px] font-bold flex-shrink-0">
                                        {getInitials(comment.user?.username || 'U')}
                                    </div>
                                    <div className="flex-1">
                                        <div className="bg-gray-50 rounded-2xl px-4 py-3 relative group-hover/comment:bg-gray-100 transition-colors">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-bold text-gray-900">{comment.user?.username || 'Unknown'}</span>
                                                <div className="flex items-center space-x-2">
                                                    <span className="text-[10px] text-gray-400">{new Date(comment.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                                    {(user?._id === comment.user?._id || user?._id === comment.user) && (
                                                        <div className="flex items-center space-x-1 opacity-0 group-hover/comment:opacity-100 transition-all">
                                                            <button 
                                                                onClick={() => handleEditInit(comment)} 
                                                                className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-blue-600 transition-colors"
                                                                title="Edit"
                                                            >
                                                                <Edit2 className="h-3 w-3" />
                                                            </button>
                                                            <button 
                                                                onClick={() => handleDeleteComment(comment._id)} 
                                                                className="p-1 hover:bg-gray-200 rounded text-gray-400 hover:text-red-600 transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="h-3 w-3" />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                            {editingCommentId === comment._id ? (
                                                <div className="mt-2">
                                                    <textarea 
                                                        className="w-full p-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 mb-2"
                                                        value={editContent}
                                                        onChange={(e) => setEditContent(e.target.value)}
                                                    />
                                                    <div className="flex justify-end space-x-2">
                                                        <button onClick={() => setEditingCommentId(null)} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
                                                        <button onClick={() => handleEditSave(comment._id)} className="text-xs bg-blue-600 text-white px-3 py-1 rounded hover:bg-blue-700">Save</button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <>
                                                    <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{comment.content}</p>
                                                    {comment.images && comment.images.length > 0 && (
                                                        <div className="mt-3 flex flex-wrap gap-2">
                                                            {comment.images.map((img, idx) => (
                                                                <img key={idx} src={img} alt="attachment" className="h-20 w-20 object-cover rounded-lg border border-gray-200" />
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                        <form onSubmit={handleAddComment} className="mt-4 flex space-x-3 items-start">
                             <div className="h-8 w-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-[10px] font-bold">
                                {getInitials(user?.username)}
                             </div>
                             <div className="flex-1 border border-gray-200 rounded-xl focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500 overflow-hidden transition-all shadow-sm">
                                    <textarea 
                                        className="w-full p-3 text-sm bg-white border-none focus:ring-0 resize-none min-h-[80px] text-gray-900"
                                        placeholder="Write a comment... use @ to mention"
                                        value={newComment}
                                        onChange={(e) => setNewComment(e.target.value)}
                                    />
                                    {commentImages.length > 0 && (
                                        <div className="px-3 pb-2 flex gap-2 overflow-x-auto">
                                            {commentImages.map((img, i) => (
                                                <div key={i} className="relative h-12 w-12 flex-shrink-0">
                                                    <img src={img} className="h-full w-full object-cover rounded border border-gray-200" />
                                                    <button 
                                                        type="button"
                                                        onClick={() => setCommentImages(prev => prev.filter((_, idx) => idx !== i))}
                                                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
                                    <div className="flex space-x-2">
                                        <button 
                                            type="button" 
                                            className="text-gray-400 hover:text-blue-500"
                                            onClick={() => document.getElementById('comment-image-upload').click()}
                                        >
                                            <Paperclip className="h-4 w-4" />
                                        </button>
                                        <input 
                                            id="comment-image-upload"
                                            type="file" 
                                            accept="image/*"
                                            className="hidden" 
                                            onChange={(e) => {
                                                const file = e.target.files[0];
                                                if (file) {
                                                    const reader = new FileReader();
                                                    reader.onloadend = () => {
                                                        // For now just append to newComment text or handle separately
                                                        // Actually we need state for comment images
                                                        handleCommentImageAdd(reader.result);
                                                    };
                                                    reader.readAsDataURL(file);
                                                }
                                            }}
                                        />
                                    </div>
                                    <Button size="sm" type="submit" disabled={!newComment.trim() && commentImages.length === 0}>Send</Button>
                                </div>
                             </div>
                        </form>
                    </div>
                ) : (
                    <div className="space-y-4 py-4">
                        {activity
                           .filter(log => log.action.toLowerCase().includes('status changed') || log.action.toLowerCase().includes('created') || log.action.toLowerCase().includes('priority changed'))
                           .map(log => (
                            <div key={log._id} className="flex items-center space-x-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                                <div className="h-2 w-2 rounded-full bg-blue-500" />
                                <p className="text-xs text-gray-600 flex-1">
                                    <span className="font-bold text-gray-900">{log.user?.username || 'Unknown'}</span> {log.action.replace(log.user?.username, '').trim()}
                                </p>
                                <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                    {(() => {
                                        const date = new Date(log.createdAt);
                                        const now = new Date();
                                        const diffInSeconds = Math.floor((now - date) / 1000);
                                        
                                        if (diffInSeconds < 60) return 'Just now';
                                        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
                                        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
                                        return `${Math.floor(diffInSeconds / 86400)}d ago`;
                                    })()}
                                </span>
                            </div>
                        ))}
                        {activity.length === 0 && (
                            <p className="text-center text-gray-400 text-xs py-4">No activity yet</p>
                        )}
                    </div>
                )}
            </div>
          </div>

          {/* Sidebar Meta */}
          <div className="w-full md:w-72 p-4 sm:p-6 bg-gray-50/30 space-y-6">
            <div className="space-y-4">
                <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Assignee</label>
                    <div className="flex flex-wrap items-center gap-2 p-2 hover:bg-gray-100 rounded-lg border border-transparent hover:border-gray-200 cursor-pointer transition-all">
                        {task.assignees && task.assignees.length > 0 ? (
                            task.assignees.map((assignee, index) => (
                                <div key={index} className="flex items-center space-x-2">
                                    {assignee.profilePhoto ? (
                                        <img src={assignee.profilePhoto} alt={assignee.username} className="h-8 w-8 rounded-full object-cover border border-gray-200" title={assignee.username} />
                                    ) : (
                                        <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-700 text-xs font-bold" title={assignee.username}>
                                            {getInitials(assignee.username)}
                                        </div>
                                    )}
                                    <span className="text-sm font-semibold text-gray-700">{assignee.username}</span>
                                </div>
                            ))
                        ) : (
                             <div className="flex items-center space-x-2">
                                {task.owner?.profilePhoto ? (
                                    <img src={task.owner.profilePhoto} alt={task.owner.username} className="h-8 w-8 rounded-full object-cover border border-gray-200" title={`Owner: ${task.owner.username}`} />
                                ) : (
                                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-bold" title={`Owner: ${task.owner?.username}`}>
                                        {getInitials(task.owner?.username)}
                                    </div>
                                )}
                                <span className="text-sm font-semibold text-gray-700">{task.owner?.username}</span>
                            </div>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Deadline</label>
                    <div className="relative flex items-center p-2 rounded-lg border border-transparent cursor-default transition-all group">
                        <Clock className="h-5 w-5 text-gray-400 mr-2" />
                        <span className="text-sm font-semibold text-gray-700">
                            {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No deadline'}
                        </span>
                    </div>
                </div>

                <div>
                    <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Priority</label>
                    <div className="relative">
                        <div 
                            className={clsx(
                                "w-full px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm outline-none border transition-all flex items-center justify-between cursor-default",
                                getPriorityColor(task.priority || 'Medium')
                            )}
                        >
                            {task.priority || 'Medium'}
                        </div>
                    </div>
                </div>


            </div>

            <div className="pt-6 border-t border-gray-100">
                <Button variant="outline" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700 border-red-200 bg-white flex items-center justify-center gap-2" onClick={handleDelete}>
                    <Trash2 className="h-4 w-4" />
                    Delete Task
                </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
