import React, { useState, useEffect } from 'react';
import { reservationAPI, anprAPI } from '../services/api';
import { useNavigate, Link } from 'react-router-dom';

export default function ActiveReservation() {
  const [reservation, setReservation] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [sessionState, setSessionState] = useState('loading'); // loading, reserved, parked, empty
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    fetchActive();
  }, []);

  useEffect(() => {
    if (sessionState === 'reserved' && reservation) {
      const interval = setInterval(() => {
        const remaining = new Date(reservation.expires_at).getTime() - Date.now();
        setTimeLeft(Math.max(0, Math.floor(remaining / 1000)));
        if(remaining <= 0) {
          setSessionState('empty');
        }
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [sessionState, reservation]);

  const fetchActive = async () => {
    try {
      const res = await reservationAPI.getActive();
      const r = res.data.find(r => r.status === 'active' || r.status === 'completed');
      if (r) {
        setReservation(r);
        if (r.status === 'active') {
          // It could still be counting down
          setSessionState('reserved');
        } else if (r.status === 'completed') {
           // We might need an actual API to check if session is active.
           // For MVP shortcut: we assume if reservation completed, it might be parked.
           // However, if it completed because they left, it wouldn't show here nicely without /api/sessions endpoint. 
           // We'll manage state optimistic for the MVP.
           setSessionState('parked');
        }
      } else {
        setSessionState('empty');
      }
    } catch (e) {
      console.error(e);
      setSessionState('empty');
    }
  };

  const handleAnprEntry = async () => {
    try {
      await anprAPI.entry({ vehicle_number: reservation.vehicle_number, slot_id: reservation.slot_id });
      setSessionState('parked');
    } catch (e) {
      setError(e.response?.data?.detail || "Entry failed");
    }
  };

  const handleAnprExit = async () => {
    try {
      const res = await anprAPI.exit({ vehicle_number: reservation.vehicle_number, slot_id: reservation.slot_id });
      navigate(`/payment/${res.data.id}`);
    } catch (e) {
      setError(e.response?.data?.detail || "Exit failed");
    }
  };

  if (sessionState === 'loading') return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (sessionState === 'empty') return (
    <div className="min-h-screen bg-gray-50 p-8 text-center">
      <h2 className="text-2xl font-bold mb-4">No Active Reservations</h2>
      <Link to="/" className="text-blue-600 underline">Go Back to Dashboard</Link>
    </div>
  );

  const formatTime = (seconds) => {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8 flex justify-center items-start pt-16">
      <div className="bg-white max-w-lg w-full rounded-2xl shadow-2xl overflow-hidden">
        <div className={`p-6 text-white text-center ${sessionState === 'reserved' ? 'bg-gradient-to-r from-blue-600 to-indigo-600' : 'bg-gradient-to-r from-green-500 to-emerald-600'}`}>
          <h2 className="text-2xl font-bold uppercase tracking-wider">{sessionState === 'reserved' ? 'Reserved' : 'Parked Active'}</h2>
        </div>
        
        <div className="p-8 space-y-6">
          <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex justify-between items-center">
            <span className="text-gray-500 font-medium">Vehicle</span>
            <span className="text-xl font-bold text-gray-900 border-2 border-gray-800 px-3 py-1 rounded bg-yellow-100">{reservation.vehicle_number}</span>
          </div>

          <div className="text-center">
            <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">Slot Info</h3>
            <p className="text-3xl font-black text-gray-800 mb-2">Slot #{reservation.slot_id}</p>
          </div>

          {sessionState === 'reserved' && (
             <div className="text-center bg-gray-900 rounded-xl p-6 shadow-inner">
               <p className="text-gray-400 text-sm mb-2 font-medium">RESERVATION EXPIRES IN</p>
               <p className="text-5xl font-mono text-yellow-400 font-bold">{formatTime(timeLeft)}</p>
             </div>
          )}
          
          <div className="pt-6 border-t border-gray-100">
            {error && <p className="text-red-500 text-center mb-4 text-sm font-bold">{error}</p>}
            
            <p className="text-xs text-center text-gray-400 mb-4 px-4">
              [Simulation] In reality, an ANPR camera detects the number plate. Use buttons below to simulate physical actions.
            </p>
            
            {sessionState === 'reserved' ? (
              <button onClick={handleAnprEntry} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg transition-all transform hover:scale-105">
                Simulate Camera: Vehicle Entered 📸
              </button>
            ) : (
              <button onClick={handleAnprExit} className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-4 rounded-xl shadow-lg transition-all transform hover:scale-105">
                Simulate Camera: Vehicle Exited 📸
              </button>
            )}
            
            <div className="mt-4 text-center">
               <Link to="/" className="text-sm font-medium text-gray-500 hover:text-gray-800 underline">Back to Map</Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
