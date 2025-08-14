const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: { type: [String], required: true },
  correctAnswerIndex: { type: Number, required: true },
  difficulty: { type: String, required: true }
});

module.exports = mongoose.model('Question', QuestionSchema); 