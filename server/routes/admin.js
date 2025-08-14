const express = require('express');
const router = express.Router();
const Question = require('../models/Question');

// TODO: Add admin routes for managing questions

// Add a new question
router.post('/add-question', async (req, res) => {
  try {
    const { question, options, correctAnswerIndex, difficulty } = req.body;
    if (!question || !options || options.length !== 4 || typeof correctAnswerIndex !== 'number' || !difficulty) {
      return res.status(400).json({ message: 'Invalid question data.' });
    }
    const newQuestion = new Question({ question, options, correctAnswerIndex, difficulty });
    await newQuestion.save();
    res.status(201).json({ message: 'Question added successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Edit an existing question
router.put('/edit-question/:id', async (req, res) => {
  try {
    const { question, options, correctAnswerIndex, difficulty } = req.body;
    const { id } = req.params;
    const updated = await Question.findByIdAndUpdate(
      id,
      { question, options, correctAnswerIndex, difficulty },
      { new: true }
    );
    if (!updated) {
      return res.status(404).json({ message: 'Question not found.' });
    }
    res.json({ message: 'Question updated successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Get all questions
router.get('/questions', async (req, res) => {
  try {
    const questions = await Question.find();
    res.json(questions);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

// Delete a question by ID
router.delete('/delete-question/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await Question.findByIdAndDelete(id);
    res.json({ message: 'Question deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router; 