import React, { useState, useEffect } from 'react';
import axios from 'axios';

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchResources();
  }, []);

  const fetchResources = async () => {
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const res = await axios.get('http://localhost:5000/api/student/resources', config);
      setResources(res.data);
    } catch (error) {
      console.error('Error fetching resources:', error);
    }
  };

  const filteredResources = filter
    ? resources.filter(r => r.category.toLowerCase().includes(filter.toLowerCase()))
    : resources;

  const categories = [...new Set(resources.map(r => r.category))];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8 text-gray-800">Learning Resources</h1>

      {/* Filter */}
      <div className="bg-white rounded-lg shadow p-4 mb-6">
        <label className="block text-gray-700 mb-2 font-semibold">Filter by Category</label>
        <select
          className="w-full md:w-64 border p-2 rounded"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {categories.map(cat => (
            <option key={cat} value={cat}>{cat}</option>
          ))}
        </select>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map(resource => (
          <div key={resource._id} className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
            <div className="mb-4">
              <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2 py-1 rounded">
                {resource.category}
              </span>
            </div>
            <h3 className="font-bold text-xl mb-2">{resource.title}</h3>
            <p className="text-gray-600 text-sm mb-4">{resource.description}</p>
            <p className="text-xs text-gray-500 mb-4">
              Uploaded: {new Date(resource.createdAt).toLocaleDateString()}
            </p>
            <a
              href={`http://localhost:5000${resource.fileUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full bg-blue-600 text-white text-center py-2 rounded hover:bg-blue-700"
            >
              📥 View/Download
            </a>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="text-center py-12 text-gray-500">
          <p className="text-xl">No resources found</p>
        </div>
      )}
    </div>
  );
};

export default Resources;