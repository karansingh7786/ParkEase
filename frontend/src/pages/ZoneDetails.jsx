import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { zoneAPI, reservationAPI } from '../services/api';

export default function ZoneDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [zone, setZone] = useState(null);
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    // In MVP we just fetch all and find the one. Ideally we'd have a GET /zones/:id
    fetchAll();
  }, [id]);

  const fetchAll = async () => {
    try {
      const res = await zoneAPI.getZones();
      const matched = res.data.find(z => z.id === parseInt(id));
      if (matched) setZone(matched);
    } catch (e) {
      console.error(e);
    }
  };

  const handleReserve = async (slotId) => {
    if (!vehicleNumber) {
      setError("Please enter a vehicle number first.");
      return;
    }
    setError('');
    try {
      await reservationAPI.create({ slot_id: slotId, vehicle_number: vehicleNumber });
      navigate('/reservation/active');
    } catch (err) {
      setError(err.response?.data?.detail || "Error confirming reservation.");
    }
  };

  if (!zone) return <div className="p-8 text-center text-gray-500">Loading Zone Details...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link to="/" className="text-blue-600 hover:text-blue-800 font-medium">← Back to Dashboard</Link>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100">
          <h2 className="text-3xl font-extrabold text-gray-900">{zone.name}</h2>
          <p className="mt-2 text-lg text-gray-600">Rate: ₹{zone.price_per_hour}/hour</p>
          
          <div className="mt-6 border-t pt-6">
            <label className="block text-sm font-semibold text-gray-700">Enter Vehicle Number before reserving</label>
            <input type="text" placeholder="e.g. MH 01 AB 1234" value={vehicleNumber} onChange={e => setVehicleNumber(e.target.value)}
              className="mt-2 max-w-sm block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            />
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Available Slots</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {zone.slots.map(slot => (
                <div key={slot.id} className={`p-4 rounded-xl border-2 text-center transition-all ${
                  slot.status === 'available' 
                    ? 'border-green-500 bg-green-50 hover:bg-green-100 hover:shadow-lg cursor-pointer' 
                    : slot.status === 'reserved' 
                    ? 'border-yellow-500 bg-yellow-50 opacity-60 cursor-not-allowed'
                    : 'border-red-500 bg-red-50 opacity-60 cursor-not-allowed'
                }`}
                onClick={() => slot.status === 'available' && handleReserve(slot.id)}>
                  <span className="block text-xl font-black text-gray-800">{slot.slot_number}</span>
                  <span className={`text-xs mt-1 font-bold uppercase ${
                    slot.status === 'available' ? 'text-green-700' : 
                    slot.status === 'reserved' ? 'text-yellow-700' : 'text-red-700'
                  }`}>{slot.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
