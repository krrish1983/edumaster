import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [resources, setResources] = useState([]);
  const [tests, setTests] = useState([]);
  const [students, setStudents] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');
  const [uploadForm, setUploadForm] = useState({
    title: '',
    description: '',
    category: '',
    file: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const [statsRes, resourcesRes, testsRes, studentsRes, attemptsRes] = await Promise.all([
        axios.get('http://localhost:5000/api/admin/dashboard', config),
        axios.get('http://localhost:5000/api/admin/resources', config),
        axios.get('http://localhost:5000/api/admin/tests', config),
        axios.get('http://localhost:5000/api/admin/students', config),
        axios.get('http://localhost:5000/api/admin/attempts', config),
      ]);

      setStats(statsRes.data);
      setResources(resourcesRes.data);
      setTests(testsRes.data);
      setStudents(studentsRes.data);
      setAttempts(attemptsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('title', uploadForm.title);
    formData.append('description', uploadForm.description);
    formData.append('category', uploadForm.category);
    formData.append('file', uploadForm.file);

    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      await axios.post('http://localhost:5000/api/admin/resources', formData, config);
      alert('Resource uploaded successfully!');
      setUploadForm({ title: '', description: '', category: '', file: null });
      fetchData();
    } catch (error) {
      console.error('Error uploading resource:', error);
      alert('Failed to upload resource');
    }
  };

  const handleDeleteResource = async (id) => {
    if (!window.confirm('Are you sure you want to delete this resource?')) return;

    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      await axios.delete(`http://localhost:5000/api/admin/resources/${id}`, config);
      alert('Resource deleted!');
      fetchData();
    } catch (error) {
      console.error('Error deleting resource:', error);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Admin Dashboard</h1>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-blue-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold">Total Students</h3>
            <p className="text-4xl font-bold">{stats.totalStudents}</p>
          </div>
          <div className="bg-green-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold">Total Tests</h3>
            <p className="text-4xl font-bold">{stats.totalTests}</p>
          </div>
          <div className="bg-purple-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold">Total Resources</h3>
            <p className="text-4xl font-bold">{stats.totalResources}</p>
          </div>
          <div className="bg-orange-500 text-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-semibold">Test Attempts</h3>
            <p className="text-4xl font-bold">{stats.totalAttempts}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="mb-6 border-b">
        <div className="flex space-x-4">
          {['overview', 'resources', 'tests', 'students', 'attempts'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 font-semibold ${
                activeTab === tab
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link to="/admin/create-test" className="bg-blue-600 text-white p-6 rounded-lg hover:bg-blue-700 text-center">
              <h3 className="text-xl font-bold">Create New Test</h3>
              <p>Add a new test with questions</p>
            </Link>
            <button
              onClick={() => setActiveTab('resources')}
              className="bg-green-600 text-white p-6 rounded-lg hover:bg-green-700"
            >
              <h3 className="text-xl font-bold">Upload Resource</h3>
              <p>Add PDFs, videos, and more</p>
            </button>
          </div>
        </div>
      )}

      {activeTab === 'resources' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Upload New Resource</h2>
          <form onSubmit={handleFileUpload} className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <input
                type="text"
                placeholder="Title"
                className="border p-2 rounded"
                value={uploadForm.title}
                onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="Category (e.g., Physics, Class 11)"
                className="border p-2 rounded"
                value={uploadForm.category}
                onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                required
              />
            </div>
            <textarea
              placeholder="Description"
              className="w-full border p-2 rounded mb-4"
              rows="3"
              value={uploadForm.description}
              onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
              required
            />
            <input
              type="file"
              className="mb-4"
              onChange={(e) => setUploadForm({ ...uploadForm, file: e.target.files[0] })}
              required
            />
            <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Upload Resource
            </button>
          </form>

          <h2 className="text-2xl font-bold mb-4">All Resources</h2>
          <div className="space-y-4">
            {resources.map(resource => (
              <div key={resource._id} className="border p-4 rounded-lg flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-lg">{resource.title}</h3>
                  <p className="text-gray-600">{resource.description}</p>
                  <p className="text-sm text-gray-500">Category: {resource.category}</p>
                  <p className="text-sm text-gray-500">Uploaded: {new Date(resource.createdAt).toLocaleDateString()}</p>
                </div>
                <button
                  onClick={() => handleDeleteResource(resource._id)}
                  className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'tests' && (
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">All Tests</h2>
            <Link to="/admin/create-test" className="bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700">
              Create New Test
            </Link>
          </div>
          <div className="space-y-4">
            {tests.map(test => (
              <div key={test._id} className="border p-4 rounded-lg">
                <h3 className="font-bold text-lg">{test.title}</h3>
                <p className="text-gray-600">{test.description}</p>
                <div className="flex space-x-4 text-sm text-gray-500 mt-2">
                  <span>⏱️ {test.timeLimit} minutes</span>
                  <span>✅ Passing: {test.passingScore}%</span>
                  <span>📅 {new Date(test.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'students' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Registered Students</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Name</th>
                  <th className="p-3 text-left">Email</th>
                  <th className="p-3 text-left">Status</th>
                  <th className="p-3 text-left">Joined</th>
                </tr>
              </thead>
              <tbody>
                {students.map(student => (
                  <tr key={student._id} className="border-b">
                    <td className="p-3">{student.name}</td>
                    <td className="p-3">{student.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-sm ${student.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        {student.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3">{new Date(student.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'attempts' && (
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold mb-4">Test Attempts</h2>
          <div className="space-y-4">
            {attempts.map(attempt => (
              <div key={attempt._id} className="border p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold">{attempt.studentId?.name}</h3>
                    <p className="text-gray-600">{attempt.testId?.title}</p>
                    <p className="text-sm text-gray-500">{new Date(attempt.completedAt).toLocaleString()}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-2xl font-bold ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                      {attempt.score.toFixed(1)}%
                    </p>
                    <p className={`text-sm ${attempt.passed ? 'text-green-600' : 'text-red-600'}`}>
                      {attempt.passed ? 'PASSED' : 'FAILED'}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;