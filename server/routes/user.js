const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    
    // Get recent tasks
    const recentTasks = await Task.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(5);

    // Get today's tasks
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const todaysTasks = await Task.find({
      userId: req.user._id,
      startTime: {
        $gte: today,
        $lt: tomorrow
      }
    }).sort({ startTime: 1 });

    res.json({
      message: 'Profile retrieved successfully',
      user,
      recentTasks,
      todaysTasks,
      stats: {
        totalTasks: user.stats.totalTasks,
        completedTasks: user.stats.completedTasks,
        postponedTasks: user.stats.postponedTasks,
        completionRate: user.stats.totalTasks > 0 
          ? Math.round((user.stats.completedTasks / user.stats.totalTasks) * 100) 
          : 0
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Error retrieving profile', error: error.message });
  }
});

// Update user profile
router.put('/profile', [
  auth,
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),
  body('profile.bio')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Bio cannot exceed 200 characters'),
  body('profile.studyGoals')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Study goals cannot exceed 500 characters'),
  body('profile.preferredStudyTime')
    .optional()
    .isIn(['morning', 'afternoon', 'evening', 'night', 'flexible'])
    .withMessage('Invalid study time preference')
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

    const updates = {};
    const allowedUpdates = ['name', 'profile'];
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Error updating profile', error: error.message });
  }
});

// Get user dashboard stats
router.get('/dashboard', auth, async (req, res) => {
  try {
    // Get tasks for the last 7 days
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const weeklyTasks = await Task.find({
      userId: req.user._id,
      createdAt: { $gte: weekAgo }
    });

    // Get upcoming tasks (next 24 hours)
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const upcomingTasks = await Task.find({
      userId: req.user._id,
      startTime: { $gte: now, $lte: tomorrow },
      status: { $in: ['pending', 'in-progress'] }
    }).sort({ startTime: 1 }).limit(5);

    // Calculate productivity metrics
    const totalThisWeek = weeklyTasks.length;
    const completedThisWeek = weeklyTasks.filter(t => t.status === 'completed').length;
    const productivityRate = totalThisWeek > 0 ? Math.round((completedThisWeek / totalThisWeek) * 100) : 0;

    res.json({
      message: 'Dashboard data retrieved successfully',
      stats: {
        weeklyTasks: totalThisWeek,
        completedThisWeek,
        productivityRate,
        upcomingTasks: upcomingTasks.length
      },
      upcomingTasks
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Error retrieving dashboard data', error: error.message });
  }
});

module.exports = router;