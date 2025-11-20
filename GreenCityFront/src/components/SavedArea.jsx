import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function SavedArea() {
  const [areas, setAreas] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Fetch areas when component mounts
    axios.get('http://localhost:8080/api/areas')
      .then(response => {
        setAreas(response.data);
      })
      .catch(error => {
        console.error('Error fetching areas:', error);
        alert('Failed to load areas');
      });
  }, []);

  const handleViewArea = (area) => {
    try {
      // Parse the GeoJSON string to an object
      const parsedGeoJSON = JSON.parse(area.geojson);
      navigate('/recommendations', { 
        state: { 
          area: {
            id: area.id,
            name: area.name,
            geometry: parsedGeoJSON.geometry,
            createdAt: area.createdAt
          }
        }
      });
    } catch (error) {
      console.error('Error parsing GeoJSON:', error);
      alert('Error viewing area details');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-md py-6 mb-8">
        <div className="max-w-8xl mx-auto px-8">
          <h1 className="text-3xl font-bold text-gray-900">Saved Areas</h1>
          <p className="mt-2 text-gray-600">View and manage your mapped locations</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-8xl mx-auto px-8">
        <div className="bg-white shadow-xl rounded-lg overflow-hidden border border-gray-200">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-800 text-white">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">ID</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Name</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Points</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Created Date</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {areas.map((area) => {
                  // Parse GeoJSON string to get coordinates
                  const geoJSON = JSON.parse(area.geojson);
                  const pointsCount = geoJSON.geometry.coordinates[0].length;
                  
                  return (
                    <tr key={area.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{area.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {area.name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full">
                          {pointsCount} points
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">
                        {new Date(area.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => handleViewArea(area)}
                          className="inline-flex items-center px-4 py-2 bg-black hover:bg-gray-900 text-black text-sm font-medium rounded-md transition-colors duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-700"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          {areas.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No areas have been saved yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
