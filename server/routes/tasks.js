const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const User = require('../models/User');
const auth = require('../middleware/auth');
const { parseNaturalLanguageInput } = require('../utils/nlpParser');

const router = express.Router();

// Get all tasks for authenticated user
router.get('/', auth, async (req, res) => {
  try {
    const { status, date } = req.query;
    const query = { userId: req.user._id };

    // Filter by status if provided
    if (status && status !== 'all') {
      query.status = status;
    }

    // Filter by date if provided
    if (date) {
      const startOfDay = new Date(date);
      startOfDay.setHours(0, 0, 0, 0);
      const endOfDay = new Date(date);
      endOfDay.setHours(23, 59, 59, 999);
      
      query.startTime = {
        $gte: startOfDay,
        $lte: endOfDay
      };
    }

    const tasks = await Task.find(query).sort({ startTime: 1 });
    
    res.json({
      message: 'Tasks retrieved successfully',
      tasks,
      count: tasks.length
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Error retrieving tasks', error: error.message });
  }
});

// Create tasks from natural language input
router.post('/create', [
  auth,
  body('input')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Task input must be at least 10 characters long')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { input } = req.body;
    
    // Parse natural language input
    const parsedTasks = parseNaturalLanguageInput(input);
    
    if (parsedTasks.length === 0) {
      return res.status(400).json({ 
        message: 'Could not parse any tasks from the input. Please use format like "2-3 DSA and 4-5 React"' 
      });
    }

    // Create tasks in database
    const createdTasks = [];
    for (const taskData of parsedTasks) {
      const task = new Task({
        userId: req.user._id,
        title: taskData.title,
        subject: taskData.subject,
        startTime: taskData.startTime,
        endTime: taskData.endTime,
        originalInput: input,
        priority: taskData.priority || 'medium'
      });
      
      await task.save();
      createdTasks.push(task);
    }

    // Update user stats
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { 'stats.totalTasks': createdTasks.length }
    });

    res.status(201).json({
      message: `Successfully created ${createdTasks.length} task(s)`,
      tasks: createdTasks,
      count: createdTasks.length
    });
  } catch (error) {
    console.error('Create tasks error:', error);
    res.status(500).json({ message: 'Error creating tasks', error: error.message });
  }
});

// Mark task as complete
router.put('/:id/complete', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.status === 'completed') {
      return res.status(400).json({ message: 'Task is already completed' });
    }

    const wasCompleted = task.status === 'completed';
    task.status = 'completed';
    task.completedAt = new Date();
    await task.save();

    // Update user stats if not already completed
    if (!wasCompleted) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { 'stats.completedTasks': 1 }
      });
    }

    res.json({
      message: 'Task marked as complete',
      task
    });
  } catch (error) {
    console.error('Complete task error:', error);
    res.status(500).json({ message: 'Error completing task', error: error.message });
  }
});

// Postpone task
router.put('/:id/postpone', [
  auth,
  body('newStartTime')
    .isISO8601()
    .withMessage('Please provide a valid start time'),
  body('newEndTime')
    .isISO8601()
    .withMessage('Please provide a valid end time')
], async (req, res) => {
  try {
    // Check validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { newStartTime, newEndTime } = req.body;
    
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    if (task.status === 'completed') {
      return res.status(400).json({ message: 'Cannot postpone completed task' });
    }

    // Validate new times
    if (new Date(newEndTime) <= new Date(newStartTime)) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    const wasPostponed = task.status === 'postponed';
    task.postponedFrom = task.startTime;
    task.startTime = new Date(newStartTime);
    task.endTime = new Date(newEndTime);
    task.status = 'postponed';
    task.reminderSent = false; // Reset reminder for new time
    await task.save();

    // Update user stats if not already postponed
    if (!wasPostponed) {
      await User.findByIdAndUpdate(req.user._id, {
        $inc: { 'stats.postponedTasks': 1 }
      });
    }

    res.json({
      message: 'Task postponed successfully',
      task
    });
  } catch (error) {
    console.error('Postpone task error:', error);
    res.status(500).json({ message: 'Error postponing task', error: error.message });
  }
});

// Delete task
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await Task.findByIdAndDelete(req.params.id);

    // Update user stats
    const statsUpdate = { 'stats.totalTasks': -1 };
    if (task.status === 'completed') {
      statsUpdate['stats.completedTasks'] = -1;
    }
    if (task.status === 'postponed') {
      statsUpdate['stats.postponedTasks'] = -1;
    }

    await User.findByIdAndUpdate(req.user._id, { $inc: statsUpdate });

    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Error deleting task', error: error.message });
  }
});

module.exports = router;