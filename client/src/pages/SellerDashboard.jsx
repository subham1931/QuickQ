import { useState, useEffect } from 'react';
import { cn } from '../lib/utils';
import { CheckCircle, Clock } from 'lucide-react';
import { io } from 'socket.io-client';

const API_URL = 'http://localhost:5000/api';
const socket = io('http://localhost:5000');

export default function SellerDashboard() {
  const [orders, setOrders] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Clock Timer
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);

    // Fetch Initial Orders
    fetch(`${API_URL}/orders`)
      .then(res => res.json())
      .then(data => setOrders(data))
      .catch(err => console.error("Failed to fetch orders:", err));

    // Socket Listeners
    socket.on('order-new', (newOrder) => {
      setOrders(prev => [newOrder, ...prev]);
      // Optional: Add sound effect here
    });

    socket.on('order-updated', (updatedOrder) => {
      setOrders(prev => prev.map(o => o._id === updatedOrder._id ? updatedOrder : o));
    });

    return () => {
      clearInterval(timer);
      socket.off('order-new');
      socket.off('order-updated');
    };
  }, []);

  const handleStatusChange = async (orderId, nextStatus) => {
    // Optimistic Update
    setOrders(prev => prev.map(order => 
      order._id === orderId ? { ...order, status: nextStatus } : order
    ));

    try {
      await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
    } catch (err) {
      console.error("Failed to update status", err);
      // Revert if needed, but socket sync usually handles it
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'bg-blue-50 border-blue-200 text-blue-700';
      case 'preparing': return 'bg-orange-50 border-orange-200 text-orange-700';
      case 'ready': return 'bg-green-50 border-green-200 text-green-700';
      default: return 'bg-slate-50 border-slate-200 text-slate-500';
    }
  };

  // Filter out completed for the main view, or keep them for history? 
  // PDF says "Seller only looks at orders...". Usually clean board is best.
  // We'll keep them visible for a moment then maybe they drop off or stay in "Completed" list.
  // For now, filtering out 'completed' from the main heavy list is managed by backend query, 
  // but let's filter visually here just in case.
  const activeOrders = orders.filter(o => o.status !== 'completed_archived'); 

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans">
      <header className="max-w-7xl mx-auto flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">KITCHEN DASHBOARD</h1>
          <p className="text-slate-500 font-medium">Live Orders Queue</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-lg shadow-sm font-mono text-xl font-bold text-slate-700 flex items-center gap-2">
           <Clock size={20} className="text-slate-400" /> {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
        {activeOrders.map(order => (
          <div key={order._id} className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
            {/* Card Header */}
            <div className={cn("px-6 py-4 border-b flex justify-between items-start", getStatusColor(order.status))}>
              <div>
                <h2 className="text-4xl font-black">{order.orderNumber}</h2>
                <span className="text-sm font-bold opacity-80 uppercase tracking-wider">{order.type}</span>
              </div>
              <div className="text-right">
                <div className="font-mono text-xs opacity-60">{new Date(order.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</div>
              </div>
            </div>

            {/* Order Items */}
            <div className="p-6 flex-1 bg-white">
              <ul className="space-y-3">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between items-start text-lg font-medium text-slate-700 border-b border-dashed border-slate-100 pb-2 last:border-0">
                    <span className="flex-1">{item.name}</span>
                    <span className="font-bold text-slate-900 ml-4">x{item.qty}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 grid grid-cols-1 gap-3">
              {order.status === 'new' && (
                <button 
                  onClick={() => handleStatusChange(order._id, 'preparing')}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-lg transition-colors shadow-lg shadow-slate-900/10 flex items-center justify-center gap-2"
                >
                   Start Cooking
                </button>
              )}
              
              {order.status === 'preparing' && (
                <button 
                  onClick={() => handleStatusChange(order._id, 'ready')}
                  className="w-full py-3 bg-orange-600 hover:bg-orange-500 text-white font-bold rounded-xl text-lg transition-colors shadow-lg shadow-orange-600/20 animate-pulse"
                >
                   Mark Ready
                </button>
              )}

              {(order.status === 'ready' || order.status === 'completed') && (
                <button 
                  disabled={order.status === 'completed'}
                  onClick={() => handleStatusChange(order._id, 'completed')}
                  className={cn(
                    "w-full py-3 text-white font-bold rounded-xl text-lg transition-colors shadow-lg flex items-center justify-center gap-2",
                    order.status === 'completed' 
                      ? "bg-slate-300 text-slate-500 shadow-none cursor-default"
                      : "bg-green-600 hover:bg-green-500 shadow-green-600/20"
                  )}
                >
                  <CheckCircle size={24} /> {order.status === 'completed' ? 'Completed' : 'Complete'}
                </button>
              )}
            </div>
          </div>
        ))}

        {activeOrders.length === 0 && (
          <div className="col-span-full py-20 text-center text-slate-400">
            <ChefHat size={64} className="mx-auto mb-4 opacity-20" /> 
            <p className="text-xl font-medium">All caught up! No active orders.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ChefHat(props) {
  return (
    <svg 
      {...props}
      xmlns="http://www.w3.org/2000/svg" 
      width="24" 
      height="24" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="M6 13.87A4 4 0 0 1 7.41 6a5.11 5.11 0 0 1 1.05-1.54 5 5 0 0 1 7.08 0A5.11 5.11 0 0 1 16.59 6 4 4 0 0 1 18 13.87V21H6Z"/>
      <line x1="6" x2="18" y1="17" y2="17"/>
    </svg>
  )
}
