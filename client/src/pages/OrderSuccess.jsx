import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CheckCircle2, Home, ChefHat, BellRing, Receipt, Clock, Loader2 } from 'lucide-react';
import { io } from 'socket.io-client';
import { cn } from '../lib/utils';

const API_URL = 'http://localhost:5000/api';
const socket = io('http://localhost:5000');

export default function OrderSuccess() {
  const { orderNumber } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  
  useEffect(() => {
    if (!orderNumber) return;

    // Fetch initial order status
    fetch(`${API_URL}/orders/${orderNumber}`)
      .then(res => res.json())
      .then(data => setOrder(data))
      .catch(err => console.error("Failed to fetch order:", err));

    // Listen for updates
    socket.on('order-updated', (updatedOrder) => {
        if (updatedOrder.orderNumber === orderNumber) {
            setOrder(updatedOrder);
        }
    });

    return () => {
        socket.off('order-updated');
    };
  }, [orderNumber]);

  if (!orderNumber) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-slate-50">
            <p className="text-slate-500 mb-4">No order found.</p>
            <button onClick={() => navigate('/')} className="text-orange-600 font-bold">Go Home</button>
        </div>
      );
  }

  if (!order) {
       return <div className="min-h-screen flex items-center justify-center text-slate-400"><Loader2 className="animate-spin mr-2" /> Loading Order...</div>;
  }

  const steps = [
      { id: 'new', label: 'Order Placed', icon: CheckCircle2, desc: 'Your order is confirmed' },
      { id: 'preparing', label: 'Preparing', icon: ChefHat, desc: 'Kitchen is working magic' },
      { id: 'ready', label: 'Ready to Serve', icon: BellRing, desc: 'Food is on the table' },
      { id: 'completed', label: 'Bill / Completed', icon: Receipt, desc: 'Thank you for dining!' }
  ];

  const getCurrentStepIndex = (status) => steps.findIndex(s => s.id === status);
  const currentStepIndex = getCurrentStepIndex(order.status);

  return (
    <div className="min-h-screen bg-slate-50 p-6 font-sans pb-32">
        <div className="max-w-md mx-auto">
            {/* Header */}
            <div className="text-center mb-8 pt-8">
                 <div className="inline-block p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Order Number</p>
                    <p className="text-4xl font-black text-slate-900 tracking-tighter">#{order.orderNumber}</p>
                 </div>
                 <h1 className="text-2xl font-bold text-slate-800">Tracking Order</h1>
            </div>

            {/* Stepper */}
            <div className="bg-white rounded-3xl p-8 shadow-xl shadow-slate-200/50 border border-slate-100 space-y-8 relative overflow-hidden">
                {/* Progress Bar Background */}
                <div className="absolute left-11 top-12 bottom-12 w-0.5 bg-slate-100"></div>
                
                {/* Progress Bar Fill - approximate calculation */}
                <div 
                    className="absolute left-11 top-12 w-0.5 bg-orange-500 transition-all duration-700 ease-out"
                    style={{ height: `${Math.max(0, currentStepIndex) * 33.33}%` }} 
                ></div>

                {steps.map((step, idx) => {
                    const isCompleted = idx <= currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const Icon = step.icon;

                    return (
                        <div key={step.id} className="relative flex items-start gap-4 z-10">
                            <div className={cn(
                                "w-6 h-6 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-500 bg-white",
                                isCompleted ? "border-orange-500 text-orange-500" : "border-slate-200 text-slate-300",
                                isCurrent && "ring-4 ring-orange-100 scale-110"
                            )}>
                                <div className={cn("w-2 h-2 rounded-full transition-all", isCompleted ? "bg-orange-500" : "bg-transparent")} />
                            </div>
                            
                            <div className={cn("flex-1 pt-0.5 transition-all duration-500", !isCompleted && "opacity-50 grayscale")}>
                                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                                    {step.label}
                                    {isCurrent && <span className="flex h-2 w-2 relative"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-orange-500"></span></span>}
                                </h3>
                                <p className="text-xs text-slate-500 leading-relaxed">{step.desc}</p>
                            </div>

                            <div className={cn(
                                "p-2 rounded-xl transition-all duration-500",
                                isCompleted ? "bg-orange-50 text-orange-600" : "bg-slate-50 text-slate-300"
                            )}>
                                <Icon size={20} />
                            </div>
                        </div>
                    );
                })}


                {order.status === 'completed' && (
                     <div className="mt-8 pt-6 border-t border-dashed border-slate-200 text-center animate-in fade-in slide-in-from-bottom-4">
                        <p className="text-slate-500 text-sm mb-2">Total Amount</p>
                        <p className="text-4xl font-black text-slate-900 mb-6">₹{order.totalAmount}</p>
                        
                        {!order.isPaid ? (
                            <button 
                                onClick={async () => {
                                    const btn = document.getElementById('pay-btn');
                                    btn.disabled = true;
                                    btn.innerHTML = `<span class="animate-spin inline-block mr-2">⏳</span> Processing...`;
                                    
                                    // Simulate network delay
                                    await new Promise(r => setTimeout(r, 1500));
                                    
                                    try {
                                        await fetch(`${API_URL}/orders/${order._id}/pay`, { method: 'PATCH' });
                                    } catch (err) {
                                        alert("Payment failed");
                                        btn.disabled = false;
                                        btn.innerText = "Pay Now";
                                    }
                                }}
                                id="pay-btn"
                                className="w-full py-4 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold text-xl shadow-lg shadow-green-600/20 active:scale-95 transition-all flex items-center justify-center gap-2"
                            >
                                Pay Now
                            </button>
                        ) : (
                            <div className="bg-green-50 text-green-700 py-4 rounded-xl font-bold text-lg flex items-center justify-center gap-2 border border-green-200">
                                <CheckCircle2 size={24} /> Payment Successful
                            </div>
                        )}
                     </div>
                )}
            </div>
            
            <button 
                onClick={() => navigate('/')}
                className="w-full mt-8 py-4 rounded-xl bg-slate-900 text-white font-bold text-lg hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 active:scale-95"
            >
                <Home size={20} /> Back to Menu
            </button>
        </div>
    </div>
  );
}
