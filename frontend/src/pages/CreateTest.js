import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const CreateTest = () => {
  const navigate = useNavigate();
  const [testInfo, setTestInfo] = useState({
    title: '',
    description: '',
    timeLimit: '',
    passingScore: '',
  });
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    questionText: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctAnswer: 'A',
  });

  const addQuestion = () => {
    if (!currentQuestion.questionText || !currentQuestion.optionA) {
      alert('Please fill in the question and options');
      return;
    }

    setQuestions([...questions, currentQuestion]);
    setCurrentQuestion({
      questionText: '',
      optionA: '',
      optionB: '',
      optionC: '',
      optionD: '',
      correctAnswer: 'A',
    });
  };

  const removeQuestion = (index) => {
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (questions.length === 0) {
      alert('Please add at least one question');
      return;
    }

    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      // Create test
      const testRes = await axios.post('http://localhost:5000/api/admin/tests', testInfo, config);
      const testId = testRes.data._id;

      // Add questions
      await axios.post(`http://localhost:5000/api/admin/tests/${testId}/questions`, { questions }, config);

      alert('Test created successfully!');
      navigate('/admin');
    } catch (error) {
      console.error('Error creating test:', error);
      alert('Failed to create test');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-gray-800">Create New Test</h1>

        <form onSubmit={handleSubmit}>
          {/* Test Info */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Test Information</h2>
            
            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Test Title</label>
              <input
                type="text"
                className="w-full border p-2 rounded"
                value={testInfo.title}
                onChange={(e) => setTestInfo({ ...testInfo, title: e.target.value })}
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Description</label>
              <textarea
                className="w-full border p-2 rounded"
                rows="3"
                value={testInfo.description}
                onChange={(e) => setTestInfo({ ...testInfo, description: e.target.value })}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-700 mb-2">Time Limit (minutes)</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={testInfo.timeLimit}
                  onChange={(e) => setTestInfo({ ...testInfo, timeLimit: e.target.value })}
                  required
                  min="1"
                />
              </div>

              <div>
                <label className="block text-gray-700 mb-2">Passing Score (%)</label>
                <input
                  type="number"
                  className="w-full border p-2 rounded"
                  value={testInfo.passingScore}
                  onChange={(e) => setTestInfo({ ...testInfo, passingScore: e.target.value })}
                  required
                  min="0"
                  max="100"
                />
              </div>
            </div>
          </div>

          {/* Add Questions */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-bold mb-4">Add Questions ({questions.length} added)</h2>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Question</label>
              <textarea
                className="w-full border p-2 rounded"
                rows="2"
                value={currentQuestion.questionText}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, questionText: e.target.value })}
                placeholder="Enter your question"
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-gray-700 mb-2">Option A</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={currentQuestion.optionA}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, optionA: e.target.value })}
                  placeholder="Option A"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Option B</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={currentQuestion.optionB}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, optionB: e.target.value })}
                  placeholder="Option B"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Option C</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={currentQuestion.optionC}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, optionC: e.target.value })}
                  placeholder="Option C"
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">Option D</label>
                <input
                  type="text"
                  className="w-full border p-2 rounded"
                  value={currentQuestion.optionD}
                  onChange={(e) => setCurrentQuestion({ ...currentQuestion, optionD: e.target.value })}
                  placeholder="Option D"
                />
              </div>
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 mb-2">Correct Answer</label>
              <select
                className="w-full border p-2 rounded"
                value={currentQuestion.correctAnswer}
                onChange={(e) => setCurrentQuestion({ ...currentQuestion, correctAnswer: e.target.value })}
              >
                <option value="A">A</option>
                <option value="B">B</option>
                <option value="C">C</option>
                <option value="D">D</option>
              </select>
            </div>

            <button
              type="button"
              onClick={addQuestion}
              className="bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700"
            >
              Add Question
            </button>
          </div>

          {/* Questions List */}
          {questions.length > 0 && (
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <h2 className="text-2xl font-bold mb-4">Questions Added</h2>
              <div className="space-y-4">
                {questions.map((q, index) => (
                  <div key={index} className="border p-4 rounded-lg">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold">Question {index + 1}</h3>
                      <button
                        type="button"
                        onClick={() => removeQuestion(index)}
                        className="text-red-600 hover:text-red-800"
                      >
                        Remove
                      </button>
                    </div>
                    <p className="mb-2">{q.questionText}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <p>A: {q.optionA}</p>
                      <p>B: {q.optionB}</p>
                      <p>C: {q.optionC}</p>
                      <p>D: {q.optionD}</p>
                    </div>
                    <p className="text-green-600 font-bold mt-2">Correct: {q.correctAnswer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit */}
          <div className="flex space-x-4">
            <button
              type="submit"
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-bold"
            >
              Create Test
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="bg-gray-400 text-white px-8 py-3 rounded-lg hover:bg-gray-500 font-bold"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTest;