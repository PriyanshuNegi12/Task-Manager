const express = require('express');
const router = express.Router();
const {
  createTask,
  getProjectTasks,
  getMyTasks,
  updateTask,
  deleteTask,
  getDashboard,
} = require('../controllers/taskController');
const { protect } = require('../middleware/auth');

// All routes protected
router.use(protect);

router.get('/dashboard', getDashboard);
router.get('/my-tasks', getMyTasks);
router.post('/', createTask);
router.get('/project/:projectId', getProjectTasks);
router.put('/:id', updateTask);
router.delete('/:id', deleteTask);

module.exports = router;
