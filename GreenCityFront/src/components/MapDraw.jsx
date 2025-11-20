import React, { useEffect, useRef } from "react";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet-draw/dist/leaflet.draw.css";
import "leaflet-draw";
import axios from "axios";
import * as turf from '@turf/turf';
import { useState } from "react";

function DrawControls() {
  const map = useMap();
  const drawnItemsRef = useRef(new L.FeatureGroup());
  const drawControlRef = useRef(null);
  const handleDrawCreated = useRef(null);

  useEffect(() => {
    const drawnItems = drawnItemsRef.current;
    map.addLayer(drawnItems);

    // Create the draw control only once
    drawControlRef.current = new L.Control.Draw({
      edit: { featureGroup: drawnItems },
      draw: {
        polygon: true,
        rectangle: true,
        polyline: false,
        circle: false,
        marker: false,
        circlemarker: true,
      },
    });

    map.addControl(drawControlRef.current);

    // Define the event handler
    handleDrawCreated.current = function (event) {
      const layer = event.layer;
      drawnItems.addLayer(layer);
      const geojson = layer.toGeoJSON();

      console.log("Drawn shape GeoJSON:", geojson);

      axios.post("http://localhost:8080/api/areas", geojson, {
        headers: { "Content-Type": "application/json" },
      })
      .then((res) => {
        // alert("✅ Area saved with id: " + res.data.id);
        alert("Area saved")
      })
      .catch((err) => {
        console.error(err);
        alert("❌ Failed to save area");
      });
    };

    // Add the event listener
    map.on(L.Draw.Event.CREATED, handleDrawCreated.current);

    return () => {
      // Clean up
      if (handleDrawCreated.current) {
        map.off(L.Draw.Event.CREATED, handleDrawCreated.current);
      }
      if (drawControlRef.current) {
        map.removeControl(drawControlRef.current);
      }
      map.removeLayer(drawnItems);
    };
  }, [map]);

  return null;
}

export default function MapDraw() {
  const [airQuality, setAirQuality] = useState(null);
  const [showInstructions, setShowInstructions] = useState(true);
  const abortController = useRef(null);

  useEffect(() => {
    const key = "c53fb5c95f0bc60efd0197e7a9a75430";
    abortController.current = new AbortController();

    const fetchAirQuality = async () => {
      try {
        const response = await axios.get(
          `http://api.openweathermap.org/data/2.5/air_pollution?lat=28.67&lon=77.42&appid=${key}`,
          { signal: abortController.current.signal }
        );
        setAirQuality(response.data);
      } catch (error) {
        if (!axios.isCancel(error)) {
          console.error("Air quality fetch error:", error);
        }
      }
    };

    fetchAirQuality();

    return () => {
      if (abortController.current) {
        abortController.current.abort();
      }
    };
  }, []);

  // Calculate AQI based on PM2.5 concentration (EPA standard)
  const calculatePM25AQI = (pm25) => {
    // EPA breakpoints for PM2.5 (μg/m³) and corresponding AQI values
    const breakpoints = [
      { pm25Low: 0, pm25High: 12, aqiLow: 0, aqiHigh: 50 },     // Good
      { pm25Low: 12.1, pm25High: 35.4, aqiLow: 51, aqiHigh: 100 }, // Moderate
      { pm25Low: 35.5, pm25High: 55.4, aqiLow: 101, aqiHigh: 150 }, // Unhealthy for Sensitive Groups
      { pm25Low: 55.5, pm25High: 150.4, aqiLow: 151, aqiHigh: 200 }, // Unhealthy
      { pm25Low: 150.5, pm25High: 250.4, aqiLow: 201, aqiHigh: 300 }, // Very Unhealthy
      { pm25Low: 250.5, pm25High: 500.4, aqiLow: 301, aqiHigh: 500 }  // Hazardous
    ];

    // Find the appropriate breakpoint
    const breakpoint = breakpoints.find(bp => pm25 >= bp.pm25Low && pm25 <= bp.pm25High);
    
    if (!breakpoint) {
      return pm25 <= 0 ? 0 : 500; // Out of range values
    }

    // Calculate AQI using the formula:
    // AQI = ((AQIhigh - AQIlow) / (Conchigh - Conclow)) * (Conc - Conclow) + AQIlow
    const aqi = Math.round(
      ((breakpoint.aqiHigh - breakpoint.aqiLow) / (breakpoint.pm25High - breakpoint.pm25Low)) 
      * (pm25 - breakpoint.pm25Low) 
      + breakpoint.aqiLow
    );

    return aqi;
  };

  const getAirQualityInfo = (components) => {
    if (!components) return {
      label: 'Unknown',
      color: 'bg-gray-100 text-gray-800',
      description: 'Air quality data unavailable'
    };

    // Calculate AQI based on PM2.5 (most commonly used indicator)
    const aqi = calculatePM25AQI(components.pm2_5);

    // Return appropriate information based on AQI value
    if (aqi <= 50) {
      return {
        label: 'Good',
        color: 'bg-green-100 text-green-800',
        description: 'Air quality is satisfactory, and air pollution poses little or no risk.',
        aqi
      };
    } else if (aqi <= 100) {
      return {
        label: 'Moderate',
        color: 'bg-yellow-100 text-yellow-800',
        description: 'Air quality is acceptable. However, there may be a health concern for a very small number of people who are unusually sensitive to air pollution.',
        aqi
      };
    } else if (aqi <= 150) {
      return {
        label: 'Unhealthy for Sensitive Groups',
        color: 'bg-orange-100 text-orange-800',
        description: 'Members of sensitive groups may experience health effects. The general public is less likely to be affected.',
        aqi
      };
    } else if (aqi <= 200) {
      return {
        label: 'Unhealthy',
        color: 'bg-red-100 text-red-800',
        description: 'Some members of the general public may experience health effects; members of sensitive groups may experience more serious health effects.',
        aqi
      };
    } else if (aqi <= 300) {
      return {
        label: 'Very Unhealthy',
        color: 'bg-purple-100 text-purple-800',
        description: 'Health alert: The risk of health effects is increased for everyone.',
        aqi
      };
    } else {
      return {
        label: 'Hazardous',
        color: 'bg-red-900 text-white',
        description: 'Health warning of emergency conditions: everyone is more likely to be affected.',
        aqi
      };
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <header className="bg-white shadow-md py-4 px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <h1 className="text-2xl font-semibold text-gray-800">
              🛰️ Satellite Area Mapper
            </h1>
            {airQuality && (
              <div className="relative group">
                {/* Get AQI info based on components rather than the pre-calculated value */}
                {(() => {
                  const aqiInfo = getAirQualityInfo(airQuality.list[0].components);
                  return (
                    <>
                      <div className={`px-3 py-1 rounded-full text-sm font-medium cursor-help ${aqiInfo.color}`}>
                        Air Quality: {aqiInfo.label} (AQI: {aqiInfo.aqi})
                      </div>
                      <div className="absolute hidden group-hover:block left-0 mt-2 w-80 px-4 py-3 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                        <h4 className="font-semibold mb-1">Air Quality Details</h4>
                        <p className="text-sm text-gray-600 mb-2">{aqiInfo.description}</p>
                        <div className="mt-2 text-xs space-y-1">
                          <p className="font-medium">Pollutant Concentrations:</p>
                          <p>PM2.5: {airQuality.list[0].components.pm2_5} μg/m³ (Primary AQI indicator)</p>
                          <p>PM10: {airQuality.list[0].components.pm10} μg/m³</p>
                          <p>NO2: {airQuality.list[0].components.no2} μg/m³</p>
                          <p>O3: {airQuality.list[0].components.o3} μg/m³</p>
                          <p>CO: {airQuality.list[0].components.co} μg/m³</p>
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Last updated: {new Date(airQuality.list[0].dt * 1000).toLocaleString()}
                        </div>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
          <button
            onClick={() => setShowInstructions(!showInstructions)}
            className="text-blue-600 hover:text-blue-700 text-sm font-medium"
          >
            {showInstructions ? 'Hide Instructions' : 'Show Instructions'}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
        {showInstructions && (
          <div className="mb-6 bg-white rounded-lg shadow-md p-4 border-l-4 border-blue-500">
            <h2 className="text-lg font-semibold text-gray-800 mb-2">How to Use:</h2>
            <ul className="space-y-2 text-gray-600">
              <li className="flex items-center">
                <span className="mr-2">1.</span>
                Use the drawing tools on the right side of the map to draw your area
              </li>
              <li className="flex items-center">
                <span className="mr-2">2.</span>
                Click polygon or rectangle icon to start drawing
              </li>
              <li className="flex items-center">
                <span className="mr-2">3.</span>
                Click points on the map to create your shape
              </li>
              <li className="flex items-center">
                <span className="mr-2">4.</span>
                Double-click to finish drawing
              </li>
            </ul>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg overflow-hidden border border-gray-200">
          <MapContainer
            center={[28.67, 77.42]}
            zoom={15}
            style={{ height: "75vh", width: "100%" }}
            className="z-0"
          >
            <TileLayer
              attribution="Tiles © Esri — Source: Esri"
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
            <DrawControls />
          </MapContainer>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 py-4">
        <div className="max-w-7xl mx-auto px-8 flex justify-between items-center text-sm text-gray-500">
          <p>© {new Date().getFullYear()} Green City Mapper</p>
          <div className="flex space-x-4">
            <a href="#" className="hover:text-gray-700">Privacy Policy</a>
            <a href="#" className="hover:text-gray-700">Terms of Service</a>
            <a href="#" className="hover:text-gray-700">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
