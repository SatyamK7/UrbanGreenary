import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polygon, FeatureGroup } from 'react-leaflet';
import { useLocation, useNavigate } from 'react-router-dom';
import { EditControl } from "react-leaflet-draw";
import L from 'leaflet';
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import axios from 'axios';

export default function Recommendations() {
  const location = useLocation();
  const navigate = useNavigate();
  const { area } = location.state || {};
  const [isEditing, setIsEditing] = useState(false);
  const [editedArea, setEditedArea] = useState(area);
  const [loading, setLoading] = useState(false);
  const [weatherData, setWeatherData] = useState(null);
  
  // Function to reverse coordinates for Leaflet
  const reverseCoordinates = (coords) => {
    return coords.map(coord => [coord[1], coord[0]]);
  };

  useEffect(() => {
    if (area) {
      fetchWeatherData();
    }
  }, [area]);

  const fetchWeatherData = async () => {
    try {
      const center = calculateCenter(area.geometry.coordinates);
      const response = await axios.get(
        `http://api.openweathermap.org/data/2.5/weather?lat=${center[0]}&lon=${center[1]}&appid=YOUR_API_KEY&units=metric`
      );
      setWeatherData(response.data);
    } catch (error) {
      console.error('Error fetching weather data:', error);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleEditComplete = async (e) => {
    try {
      setLoading(true);
      const layer = e.layers.getLayers()[0];
      const geoJson = layer.toGeoJSON();
      
      // Update the area in the backend
      await axios.put(`http://localhost:8080/api/areas/${area.id}`, geoJson);
      
      setEditedArea({ ...area, geometry: geoJson.geometry });
      setIsEditing(false);
      alert('Area updated successfully!');
    } catch (error) {
      console.error('Error updating area:', error);
      alert('Failed to update area');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this area?')) {
      try {
        setLoading(true);
        await axios.delete(`http://localhost:8080/api/areas/${area.id}`);
        navigate('/saved-areas');
      } catch (error) {
        console.error('Error deleting area:', error);
        alert('Failed to delete area');
      } finally {
        setLoading(false);
      }
    }
  };

  // Calculate center of the polygon
  const calculateCenter = (coordinates) => {
    if (!coordinates || coordinates.length === 0) return [28.67, 77.42]; // Default center
    const points = coordinates[0];
    const lats = points.map(p => p[1]);
    const lngs = points.map(p => p[0]);
    return [
      (Math.min(...lats) + Math.max(...lats)) / 2,
      (Math.min(...lngs) + Math.max(...lngs)) / 2
    ];
  };

  const center = area ? calculateCenter(area.geometry.coordinates) : [28.67, 77.42];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white shadow-md py-4 px-8">
        <h1 className="text-2xl font-semibold text-gray-800">
          Area Recommendations
        </h1>
      </header>

      <div className="flex-1 p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-md p-4">
              <div className="rounded-lg overflow-hidden" style={{ height: "60vh" }}>
                <MapContainer
                  center={center}
                  zoom={15}
                  style={{ height: "100%", width: "100%" }}
                >
                  <TileLayer
                    attribution="Tiles © Esri — Source: Esri"
                    url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  />
                  {!isEditing && editedArea && (
                    <Polygon
                      positions={reverseCoordinates(editedArea.geometry.coordinates[0])}
                      pathOptions={{
                        color: 'yellow',
                        fillColor: 'yellow',
                        fillOpacity: 0.3,
                        weight: 2
                      }}
                    />
                  )}
                  {isEditing && (
                    <FeatureGroup>
                      <EditControl
                        position="topright"
                        onEdited={handleEditComplete}
                        draw={{
                          rectangle: false,
                          circle: false,
                          circlemarker: false,
                          marker: false,
                          polyline: false,
                          polygon: {
                            allowIntersection: false,
                            drawError: {
                              color: '#e1e4e8',
                              message: '<strong>Oh snap!<strong> you can\'t draw that!'
                            },
                            shapeOptions: {
                              color: 'yellow',
                              fillOpacity: 0.3
                            }
                          }
                        }}
                      />
                    </FeatureGroup>
                  )}
                </MapContainer>
              </div>
            </div>
          </div>

          {/* Recommendations Section */}
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-xl font-semibold mb-4">Recommendations</h2>
            <div className="space-y-4">
              {/* Weather Information */}
              {weatherData && (
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-medium text-blue-800">Current Weather</h3>
                  <div className="text-sm text-blue-600 mt-1 space-y-1">
                    <p>Temperature: {weatherData.main.temp}°C</p>
                    <p>Humidity: {weatherData.main.humidity}%</p>
                    <p>Weather: {weatherData.weather[0].description}</p>
                  </div>
                </div>
              )}

              {/* Area Statistics */}
              <div className="p-4 bg-green-50 rounded-lg">
                <h3 className="font-medium text-green-800">Area Statistics</h3>
                <div className="text-sm text-green-600 mt-1 space-y-1">
                  <p>Type: {editedArea?.geometry?.type}</p>
                  <p>Points: {editedArea?.geometry?.coordinates[0]?.length || 0}</p>
                  <p>Last Updated: {new Date(editedArea?.updatedAt || Date.now()).toLocaleDateString()}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium text-black-800 mb-3">Actions</h3>
                <div className="space-y-2">
                  <button
                    onClick={handleEdit}
                    disabled={isEditing || loading}
                    className="w-full px-4 py-2 bg-blue-600 text-black rounded hover:bg-blue-700 disabled:bg-gray-400"
                  >
                    {isEditing ? 'Editing...' : 'Edit Area'}
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={loading}
                    className="w-full px-4 py-2 bg-red-600 text-black rounded hover:bg-red-700 disabled:bg-gray-400"
                  >
                    Delete Area
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}