const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { createWorkspace, getWorkspaces, addMember } = require('../controllers/workspaceController');
const { createProject, getProjects, getAllProjects } = require('../controllers/projectController');
const { createTask, getTasks, updateTask, deleteTask, getTaskActivity } = require('../controllers/taskController');
const { addComment, getComments, updateComment, deleteComment } = require('../controllers/commentController');
const { getNotifications, markAsRead } = require('../controllers/notificationController');

// Workspace Routes
router.route('/workspaces').post(protect, createWorkspace).get(protect, getWorkspaces);
router.route('/workspaces/:id/members').post(protect, addMember);

// Project Routes
router.route('/projects').post(protect, createProject).get(protect, getAllProjects);
router.route('/projects/:workspaceId').get(protect, getProjects);

// Task Routes
router.route('/tasks').post(protect, createTask).get(protect, getTasks);
router.route('/tasks/:projectId').get(protect, getTasks);
router.route('/tasks/:id').put(protect, updateTask).delete(protect, deleteTask);
router.route('/tasks/:id/activity').get(protect, getTaskActivity);

// Comment Routes
router.route('/comments').post(protect, addComment);
router.route('/comments/:taskId').get(protect, getComments);
router.route('/comments/:id').put(protect, updateComment).delete(protect, deleteComment);

// Notification Routes
router.route('/notifications').get(protect, getNotifications);
router.route('/notifications/:id').put(protect, markAsRead);

// Search Route
router.get('/search', protect, require('../controllers/searchController').searchAll);

module.exports = router;
