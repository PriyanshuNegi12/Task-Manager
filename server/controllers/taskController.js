const Task = require('../models/Task');
const Project = require('../models/Project');

// ─── Helper: Check if user is member of project ─
const getProjectMember = (project, userId) => {
  return project.members.find(
    (m) => m.user.toString() === userId.toString()
  );
};

// ─── Create Task ───────────────────────────────
// POST /api/tasks
const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, projectId, assignedTo } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ message: 'Title and projectId are required' });
    }

    // Check project exists
    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check user is a member
    const member = getProjectMember(project, req.user._id);
    if (!member) {
      return res.status(403).json({ message: 'Not a member of this project' });
    }

    // Only admin can create tasks
    if (member.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can create tasks' });
    }

    const task = await Task.create({
      title,
      description,
      priority,
      dueDate,
      project: projectId,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
    });

    // Populate before sending back
    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── Get All Tasks in a Project ────────────────
// GET /api/tasks/project/:projectId
const getProjectTasks = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // Check user is a member
    const member = getProjectMember(project, req.user._id);
    if (!member) {
      return res.status(403).json({ message: 'Not a member of this project' });
    }

    const tasks = await Task.find({ project: req.params.projectId })
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── Get My Tasks (assigned to logged in user) ─
// GET /api/tasks/my-tasks
const getMyTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ assignedTo: req.user._id })
      .populate('project', 'name')
      .populate('createdBy', 'name email')
      .sort({ dueDate: 1 }); // Sort by due date

    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── Update Task ───────────────────────────────
// PUT /api/tasks/:id
const updateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Get the project to check role
    const project = await Project.findById(task.project);
    const member = getProjectMember(project, req.user._id);

    if (!member) {
      return res.status(403).json({ message: 'Not a member of this project' });
    }

    // Members can only update status of their own tasks
    if (member.role !== 'admin') {
      const isAssigned = task.assignedTo &&
        task.assignedTo.toString() === req.user._id.toString();

      if (!isAssigned) {
        return res.status(403).json({ message: 'You can only update your own tasks' });
      }

      // Member can only change status, nothing else
      task.status = req.body.status || task.status;
    } else {
      // Admin can update everything
      task.title = req.body.title || task.title;
      task.description = req.body.description || task.description;
      task.status = req.body.status || task.status;
      task.priority = req.body.priority || task.priority;
      task.dueDate = req.body.dueDate || task.dueDate;
      task.assignedTo = req.body.assignedTo || task.assignedTo;
    }

    await task.save();

    await task.populate('assignedTo', 'name email');
    await task.populate('createdBy', 'name email');

    res.json(task);
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── Delete Task ───────────────────────────────
// DELETE /api/tasks/:id
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    const project = await Project.findById(task.project);
    const member = getProjectMember(project, req.user._id);

    // Only admin can delete tasks
    if (!member || member.role !== 'admin') {
      return res.status(403).json({ message: 'Only admins can delete tasks' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// ─── Dashboard Stats ───────────────────────────
// GET /api/tasks/dashboard
const getDashboard = async (req, res) => {
  try {
    // Get all projects user is part of
    const projects = await Project.find({ 'members.user': req.user._id });
    const projectIds = projects.map((p) => p._id);

    // All tasks in those projects
    const allTasks = await Task.find({ project: { $in: projectIds } })
      .populate('assignedTo', 'name email')
      .populate('project', 'name');

    const now = new Date();

    // Calculate stats
    const totalTasks = allTasks.length;
    const todoTasks = allTasks.filter((t) => t.status === 'todo').length;
    const inProgressTasks = allTasks.filter((t) => t.status === 'in_progress').length;
    const doneTasks = allTasks.filter((t) => t.status === 'done').length;
    const overdueTasks = allTasks.filter(
      (t) => t.dueDate && new Date(t.dueDate) < now && t.status !== 'done'
    ).length;

    // Tasks per user
    const taskPerUser = {};
    allTasks.forEach((task) => {
      if (task.assignedTo) {
        const userName = task.assignedTo.name;
        taskPerUser[userName] = (taskPerUser[userName] || 0) + 1;
      }
    });

    res.json({
      totalTasks,
      totalProjects: projects.length,
      byStatus: {
        todo: todoTasks,
        in_progress: inProgressTasks,
        done: doneTasks,
      },
      overdueTasks,
      taskPerUser,
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

module.exports = {
  createTask,
  getProjectTasks,
  getMyTasks,
  updateTask,
  deleteTask,
  getDashboard,
};