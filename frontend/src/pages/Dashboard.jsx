import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { zoneAPI } from '../services/api';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const containerStyle = {
  width: '100%',
  height: '400px'
};

const center = {
  lat: 19.0760,
  lng: 72.8777
};

export default function Dashboard() {
  const [zones, setZones] = useState([]);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "YOUR_DUMMY_KEY"
  });

  useEffect(() => {
    fetchZones();
  }, []);

  const fetchZones = async () => {
    try {
      const res = await zoneAPI.getZones();
      setZones(res.data);
    } catch (error) {
      console.error("Failed to fetch zones", error);
    }
  };

  const seedDemoData = async () => {
    try {
      await zoneAPI.seedZones();
      fetchZones();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        <header className="flex justify-between items-center bg-white p-4 shadow rounded-lg bg-gradient-to-r from-blue-900 to-blue-700 text-white">
          <h1 className="text-2xl font-bold">ParkEase Dashboard</h1>
          <div className="flex gap-4">
            <Link to="/reservation/active" className="bg-yellow-500 hover:bg-yellow-600 px-4 py-2 rounded font-semibold text-white transition-colors text-sm flex items-center">
              Active Session
            </Link>
            <button onClick={logout} className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-sm transition-colors">Logout</button>
          </div>
        </header>

        {zones.length === 0 && (
          <div className="bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 p-4 mb-4" role="alert">
            <p className="font-bold">No zones found</p>
            <p>If this is the first time running the MVP, click <button onClick={seedDemoData} className="underline font-bold">here</button> to seed dummy zones in Mumbai.</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow overflow-hidden flex flex-col">
            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800">Map View</h2>
            </div>
            {isLoaded ? (
              <GoogleMap
                mapContainerStyle={containerStyle}
                center={zones.length > 0 ? { lat: zones[0].latitude, lng: zones[0].longitude } : center}
                zoom={12}
              >
                {zones.map(zone => (
                  <Marker 
                    key={zone.id} 
                    position={{ lat: zone.latitude, lng: zone.longitude }} 
                    onClick={() => navigate(`/zone/${zone.id}`)}
                    label={String(zone.available_count)}
                  />
                ))}
              </GoogleMap>
            ) : <div className="p-8 text-center text-gray-500">Loading Map...</div>}
          </div>

          <div className="bg-white rounded-lg shadow overflow-hidden flex flex-col h-[400px] md:h-auto">
             <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-800">Available Zones</h2>
            </div>
            <div className="p-4 overflow-y-auto flex-1">
              <ul className="space-y-4">
                {zones.map(zone => (
                  <li key={zone.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer bg-white" onClick={() => navigate(`/zone/${zone.id}`)}>
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">{zone.name}</h3>
                        <p className="text-gray-500 text-sm">₹{zone.price_per_hour}/hr</p>
                      </div>
                      <div className={`text-center px-4 py-2 rounded-lg ${zone.available_count > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                        <span className="block text-2xl font-bold">{zone.available_count}</span>
                        <span className="text-xs uppercase tracking-wider">Slots</span>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
