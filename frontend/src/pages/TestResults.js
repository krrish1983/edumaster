import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const TestResults = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const data = location.state;

  if (!data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <p>No results data found.</p>
        <button onClick={() => navigate('/dashboard')} className="bg-blue-600 text-white px-4 py-2 rounded">
          Go to Dashboard
        </button>
      </div>
    );
  }

  const { score, passed, correctAnswers, totalQuestions, questions, studentAnswers } = data;

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        {/* Results Header */}
        <div className={`rounded-lg shadow-lg p-8 mb-8 ${passed ? 'bg-green-50' : 'bg-red-50'}`}>
          <div className="text-center">
            <h1 className={`text-4xl font-bold mb-4 ${passed ? 'text-green-600' : 'text-red-600'}`}>
              {passed ? '🎉 Congratulations!' : '😔 Keep Trying!'}
            </h1>
            <p className={`text-2xl font-semibold mb-2 ${passed ? 'text-green-700' : 'text-red-700'}`}>
              {passed ? 'You Passed!' : 'You Did Not Pass'}
            </p>
            <div className="text-6xl font-bold my-4">{score.toFixed(1)}%</div>
            <p className="text-lg text-gray-700">
              You answered {correctAnswers} out of {totalQuestions} questions correctly
            </p>
          </div>
        </div>

        {/* Question Review */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold mb-6 text-gray-800">Answer Review</h2>
          
          <div className="space-y-6">
            {questions.map((question, index) => {
              const studentAnswer = studentAnswers.find(sa => sa.questionId === question._id.toString());
              const isCorrect = studentAnswer?.selectedAnswer === question.correctAnswer;

              return (
                <div key={question._id} className={`border-2 rounded-lg p-6 ${isCorrect ? 'border-green-300 bg-green-50' : 'border-red-300 bg-red-50'}`}>
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="font-bold text-lg flex-1">
                      Question {index + 1}: {question.questionText}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${isCorrect ? 'bg-green-200 text-green-800' : 'bg-red-200 text-red-800'}`}>
                      {isCorrect ? '✓ Correct' : '✗ Wrong'}
                    </span>
                  </div>

                  <div className="space-y-2 mb-4">
                    {['A', 'B', 'C', 'D'].map(option => {
                      const isStudentAnswer = studentAnswer?.selectedAnswer === option;
                      const isCorrectAnswer = question.correctAnswer === option;

                      return (
                        <div
                          key={option}
                          className={`p-3 rounded ${
                            isCorrectAnswer
                              ? 'bg-green-200 border-2 border-green-500'
                              : isStudentAnswer
                              ? 'bg-red-200 border-2 border-red-500'
                              : 'bg-white'
                          }`}
                        >
                          <span className="font-bold mr-2">{option}.</span>
                          {question[`option${option}`]}
                          {isCorrectAnswer && <span className="ml-2 text-green-700 font-bold">✓ Correct Answer</span>}
                          {isStudentAnswer && !isCorrectAnswer && <span className="ml-2 text-red-700 font-bold">✗ Your Answer</span>}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="mt-8 text-center">
          <button
            onClick={() => navigate('/dashboard')}
            className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default TestResults;