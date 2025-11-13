const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { authenticateToken, isAdmin } = require('../middleware/auth');
const Resource = require('../models/Resource');
const Test = require('../models/Test');
const Question = require('../models/Question');
const TestAttempt = require('../models/TestAttempt');
const User = require('../models/User');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({ storage });

// All routes require admin authentication
router.use(authenticateToken, isAdmin);

// @route   GET /api/admin/dashboard
// @desc    Get dashboard statistics
// @access  Admin
router.get('/dashboard', async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalTests = await Test.countDocuments();
    const totalResources = await Resource.countDocuments();
    const totalAttempts = await TestAttempt.countDocuments();

    res.json({
      totalStudents,
      totalTests,
      totalResources,
      totalAttempts,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/resources
// @desc    Upload a new resource
// @access  Admin
router.post('/resources', upload.single('file'), async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: 'File is required' });
    }

    const resource = new Resource({
      title,
      description,
      category,
      fileUrl: `/uploads/${req.file.filename}`,
      fileType: req.file.mimetype,
      uploadedBy: req.user._id,
    });

    await resource.save();
    res.status(201).json(resource);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/resources
// @desc    Get all resources
// @access  Admin
router.get('/resources', async (req, res) => {
  try {
    const resources = await Resource.find().sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/admin/resources/:id
// @desc    Delete a resource
// @access  Admin
router.delete('/resources/:id', async (req, res) => {
  try {
    await Resource.findByIdAndDelete(req.params.id);
    res.json({ message: 'Resource deleted' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/tests
// @desc    Create a new test
// @access  Admin
router.post('/tests', async (req, res) => {
  try {
    const { title, description, timeLimit, passingScore } = req.body;

    const test = new Test({
      title,
      description,
      timeLimit,
      passingScore,
      createdBy: req.user._id,
    });

    await test.save();
    res.status(201).json(test);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/tests
// @desc    Get all tests
// @access  Admin
router.get('/tests', async (req, res) => {
  try {
    const tests = await Test.find().sort({ createdAt: -1 });
    res.json(tests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/admin/tests/:testId/questions
// @desc    Add questions to a test
// @access  Admin
router.post('/tests/:testId/questions', async (req, res) => {
  try {
    const { questions } = req.body;

    const questionDocs = questions.map((q, index) => ({
      testId: req.params.testId,
      questionText: q.questionText,
      optionA: q.optionA,
      optionB: q.optionB,
      optionC: q.optionC,
      optionD: q.optionD,
      correctAnswer: q.correctAnswer,
      order: index,
    }));

    await Question.insertMany(questionDocs);
    res.status(201).json({ message: 'Questions added successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/tests/:testId/questions
// @desc    Get all questions for a test
// @access  Admin
router.get('/tests/:testId/questions', async (req, res) => {
  try {
    const questions = await Question.find({ testId: req.params.testId }).sort({ order: 1 });
    res.json(questions);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/students
// @desc    Get all students
// @access  Admin
router.get('/students', async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).select('-password');
    res.json(students);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/admin/attempts
// @desc    Get all test attempts
// @access  Admin
router.get('/attempts', async (req, res) => {
  try {
    const attempts = await TestAttempt.find()
      .populate('studentId', 'name email')
      .populate('testId', 'title')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;