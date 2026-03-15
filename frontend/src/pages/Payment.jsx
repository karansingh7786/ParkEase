import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { paymentAPI } from '../services/api';

export default function Payment() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    initPayment();
  }, [sessionId]);

  const initPayment = async () => {
    try {
      const res = await paymentAPI.createOrder({ session_id: parseInt(sessionId) });
      setOrder(res.data);
    } catch (e) {
      setError("Failed to initialize payment. " + (e.response?.data?.detail || ""));
    }
  };

  const handleRazorpay = async () => {
    setLoading(true);
    
    // Simulate Razorpay SDK behavior for MVP simplicity if actual test keys aren't loaded in the browser
    // The backend handles 'dummy' key by skipping real signature validation.
    
    // We will just directly hit verify with mock data
    try {
       await paymentAPI.verify({
         session_id: parseInt(sessionId),
         razorpay_order_id: order.order_id,
         razorpay_payment_id: "pay_mock_" + Math.floor(Math.random() * 1000000),
         razorpay_signature: "mock_signature"
       });
       
       alert("Payment Successful! Thank you for using ParkEase.");
       navigate('/');
    } catch (e) {
       setError("Payment verification failed.");
    } finally {
       setLoading(false);
    }
    
    /* IDEAL RAZORPAY INTEGRATION (requires script included in index.html):
    const options = {
      key: import.meta.env.VITE_RAZORPAY_KEY || "dummy",
      amount: order.amount,
      currency: order.currency,
      name: "ParkEase",
      description: "Parking Ticket",
      order_id: order.order_id,
      handler: async function (response) {
        try {
          await paymentAPI.verify({
             session_id: parseInt(sessionId),
             razorpay_order_id: response.razorpay_order_id,
             razorpay_payment_id: response.razorpay_payment_id,
             razorpay_signature: response.razorpay_signature
          });
          navigate('/');
        } catch (err) {
          setError("Verification failed server-side");
        }
      },
    };
    const rzp = new window.Razorpay(options);
    rzp.open();
    */
  };

  if (error) return <div className="p-8 text-center text-red-500 font-bold">{error}</div>;
  if (!order) return <div className="p-8 text-center text-gray-500">Calculating final charges...</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <h2 className="mt-6 text-center text-3xl font-extrabold text-blue-900">
          Complete Payment
        </h2>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
         <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10 text-center">
            <h3 className="text-gray-500 text-sm font-semibold uppercase tracking-wider mb-2">Total Amount Due</h3>
            <p className="text-5xl font-mono text-gray-900 font-bold mb-8">
               ₹{(order.amount / 100).toFixed(2)}
            </p>

            <button 
              onClick={handleRazorpay}
              disabled={loading}
              className={`w-full flex justify-center py-4 px-4 border border-transparent rounded-lg shadow-sm text-lg font-medium text-white 
                ${loading ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'} 
                focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors`}
            >
              {loading ? 'Processing...' : 'Pay with MOCK Razorpay'}
            </button>
            
            <p className="mt-4 text-xs text-gray-400">
               * This is a simulated Razorpay checkout for hackathon MVP. Real integration code is included but bypassed.
            </p>
         </div>
      </div>
    </div>
  );
}
