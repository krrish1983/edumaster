import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const StudentDashboard = () => {
  const [tests, setTests] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [resources, setResources] = useState([]);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const [testsRes, attemptsRes, resourcesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/student/tests', config),
        axios.get('http://localhost:5000/api/student/my-attempts', config),
        axios.get('http://localhost:5000/api/student/resources', config),
      ]);

      setTests(testsRes.data);
      setAttempts(attemptsRes.data);
      setResources(resourcesRes.data.slice(0, 3)); // Show only 3 recent
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Student Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold">Available Tests</h3>
          <p className="text-4xl font-bold">{tests.length}</p>
        </div>
        <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold">Tests Completed</h3>
          <p className="text-4xl font-bold">{attempts.length}</p>
        </div>
        <div className="bg-purple-500 text-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-semibold">Average Score</h3>
          <p className="text-4xl font-bold">
            {attempts.length > 0
              ? (attempts.reduce((sum, a) => sum + a.score, 0) / attempts.length).toFixed(1)
              : 0}%
          </p>
        </div>
      </div>

      {/* Available Tests */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Available Tests</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tests.map(test => (
            <div key={test._id} className="border p-4 rounded-lg hover:shadow-lg transition">
              <h3 className="font-bold text-lg mb-2">{test.title}</h3>
              <p className="text-gray-600 text-sm mb-4">{test.description}</p>
              <div className="flex justify-between items-center text-sm text-gray-500 mb-4">
                <span>⏱️ {test.timeLimit} min</span>
                <span>✅ Pass: {test.passingScore}%</span>
              </div>
              <Link
                to={`/test/${test._id}`}
                className="block w-full bg-blue-600 text-white text-center py-2 rounded hover:bg-blue-700"
              >
                Start Test
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Resources */}
      <div className="bg-white rounded-lg shadow p-6 mb-8">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold">Recent Resources</h2>
          <Link to="/resources" className="text-blue-600 hover:underline">View All</Link>
        </div>
        <div className="space-y-3">
          {resources.map(resource => (
            <div key={resource._id} className="border p-4 rounded-lg flex justify-between items-center">
              <div>
                <h3 className="font-bold">{resource.title}</h3>
                <p className="text-sm text-gray-600">{resource.category}</p>
              </div>
              <a
                href={`http://localhost:5000${resource.fileUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
              >
                View
              </a>
            </div>
          ))}
        </div>
      </div>

      {/* Test History */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-bold mb-4">My Test History</h2>
        <div className="space-y-3">
          {attempts.map(attempt => (
            <div key={attempt._id} className="border p-4 rounded-lg flex justify-between items-center">
              <div>
                <h3 className="font-bold">{attempt.testId?.title}</h3>
                <p className="text-sm text-gray-500">{new Date(attempt.completedAt).toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className={`text-xl font-bold ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {attempt.score.toFixed(1)}%
                </p>
                <p className={`text-sm ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {attempt.passed ? 'PASSED' : 'FAILED'}
                </p>
              </div>
            </div>
          ))}
          {attempts.length === 0 && (
            <p className="text-gray-500 text-center py-8">No tests taken yet</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;