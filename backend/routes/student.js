const express = require('express');
const router = express.Router();
const { authenticateToken, isStudent } = require('../middleware/auth');
const Resource = require('../models/Resource');
const Test = require('../models/Test');
const Question = require('../models/Question');
const TestAttempt = require('../models/TestAttempt');

// All routes require student authentication
router.use(authenticateToken);

// @route   GET /api/student/resources
// @desc    Get all active resources
// @access  Student
router.get('/resources', async (req, res) => {
  try {
    const resources = await Resource.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(resources);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/tests
// @desc    Get all active tests
// @access  Student
router.get('/tests', async (req, res) => {
  try {
    const tests = await Test.find({ isActive: true }).sort({ createdAt: -1 });
    res.json(tests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/tests/:testId
// @desc    Get test details with questions
// @access  Student
router.get('/tests/:testId', async (req, res) => {
  try {
    const test = await Test.findById(req.params.testId);
    const questions = await Question.find({ testId: req.params.testId })
      .select('-correctAnswer')
      .sort({ order: 1 });

    res.json({ test, questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/student/tests/:testId/submit
// @desc    Submit test answers
// @access  Student
router.post('/tests/:testId/submit', async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;

    const questions = await Question.find({ testId: req.params.testId });
    const test = await Test.findById(req.params.testId);

    let correctAnswers = 0;
    const studentAnswers = [];

    answers.forEach(answer => {
      const question = questions.find(q => q._id.toString() === answer.questionId);
      if (question && question.correctAnswer === answer.selectedAnswer) {
        correctAnswers++;
      }
      studentAnswers.push({
        questionId: answer.questionId,
        selectedAnswer: answer.selectedAnswer,
      });
    });

    const score = (correctAnswers / questions.length) * 100;
    const passed = score >= test.passingScore;

    const attempt = new TestAttempt({
      studentId: req.user._id,
      testId: req.params.testId,
      answers: studentAnswers,
      score,
      passed,
      timeTaken,
    });

    await attempt.save();

    const questionsWithAnswers = await Question.find({ testId: req.params.testId }).sort({ order: 1 });

    res.json({
      attemptId: attempt._id,
      score,
      passed,
      correctAnswers,
      totalQuestions: questions.length,
      questions: questionsWithAnswers,
      studentAnswers: answers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/student/my-attempts
// @desc    Get student's test history
// @access  Student
router.get('/my-attempts', async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ studentId: req.user._id })
      .populate('testId', 'title')
      .sort({ completedAt: -1 });
    res.json(attempts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;