import { useState, useMemo, useEffect } from 'react';
import { ShoppingBag, Minus, Plus, ChefHat, UtensilsCrossed, Package, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000/api';

export default function CustomerApp() {
  const [cart, setCart] = useState({});
  const [orderType, setOrderType] = useState('dine-in');
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch(`${API_URL}/menu`)
      .then(res => res.json())
      .then(data => {
        setMenuItems(data);
        setLoading(false);
      })
      .catch(err => console.error("Failed to fetch menu:", err));
  }, []);

  const handleQtyChange = (itemId, change) => {
    setCart(prev => {
      const currentQty = prev[itemId] || 0;
      const newQty = Math.max(0, currentQty + change);
      if (newQty === 0) {
        const { [itemId]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [itemId]: newQty };
    });
  };

  const totalItems = Object.values(cart).reduce((a, b) => a + b, 0);
  const totalPrice = useMemo(() => {
    return Object.entries(cart).reduce((total, [itemId, qty]) => {
      const item = menuItems.find(i => i._id === itemId);
      return total + (item?.price || 0) * qty;
    }, 0);
  }, [cart, menuItems]);

  const handlePlaceOrder = async () => {
    const items = Object.entries(cart).map(([itemId, qty]) => {
      const item = menuItems.find(i => i._id === itemId);
      return {
        name: item.name,
        menuItemId: itemId,
        qty: qty,
        price: item.price
      };
    });

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          type: orderType,
          items,
          totalAmount: totalPrice
        }),
      });
      const data = await res.json();
      if (res.ok) {
        navigate(`/order-success/${data.orderNumber}`);
      }
    } catch (error) {
      console.error("Order failed:", error);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading Menu...</div>;

  return (
    <div className="min-h-screen bg-slate-50 pb-32 font-sans selection:bg-orange-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-4 shadow-sm">
        <div className="max-w-md mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-orange-600 p-2 rounded-lg text-white">
              <UtensilsCrossed size={20} />
            </div>
            <div>
              <h1 className="font-bold text-slate-800 text-lg leading-tight">Biryani Rush</h1>
              <p className="text-xs text-slate-500 font-medium tracking-wide">FAST & FLAVORFUL</p>
            </div>
          </div>
          <button 
            onClick={() => navigate('/seller')}
            className="text-xs font-semibold text-slate-400 hover:text-orange-600 transition-colors"
          >
            Owner?
          </button>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 pt-6 space-y-6">
        
        {/* Order Type Toggle */}
        <div className="bg-white p-1 rounded-xl shadow-sm border border-slate-100 flex">
          <button
            onClick={() => setOrderType('dine-in')}
            className={cn(
              "flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all",
              orderType === 'dine-in' 
                ? "bg-slate-900 text-white shadow-md" 
                : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <ChefHat size={16} /> Dine-In
          </button>
          <button
            onClick={() => setOrderType('takeaway')}
            className={cn(
              "flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 transition-all",
              orderType === 'takeaway' 
                ? "bg-orange-600 text-white shadow-md" 
                : "text-slate-500 hover:bg-slate-50"
            )}
          >
            <Package size={16} /> Takeaway
          </button>
        </div>

        {/* Menu Items */}
        <div className="space-y-4">
          <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
            Recommended <span className="text-orange-600">🔥</span>
          </h2>
          
          {menuItems.map((item) => {
            const qty = cart[item._id] || 0;
            return (
              <div key={item._id} className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex gap-4 transition-all hover:shadow-md">
                <div className="w-24 h-24 shrink-0 rounded-xl overflow-hidden bg-slate-100 relative">
                    <img 
                        src={item.image} 
                        alt={item.name}
                        className="w-full h-full object-cover"
                    />
                </div>
                
                <div className="flex flex-col flex-1 justify-between py-1">
                  <div>
                    <h3 className="font-bold text-slate-800 leading-tight">{item.name}</h3>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1">{item.description}</p>
                  </div>
                  
                  <div className="flex items-center justify-between mt-3">
                    <span className="font-bold text-slate-900">₹{item.price}</span>
                    
                    {qty === 0 ? (
                      <button 
                        onClick={() => handleQtyChange(item._id, 1)}
                        className="bg-orange-50 text-orange-600 px-4 py-1.5 rounded-lg text-sm font-bold border border-orange-100 shadow-sm active:scale-95 transition-transform"
                      >
                        ADD
                      </button>
                    ) : (
                      <div className="flex items-center gap-3 bg-slate-900 text-white px-2 py-1 rounded-lg shadow-md">
                        <button onClick={() => handleQtyChange(item._id, -1)} className="p-1 hover:text-orange-400 transition-colors"><Minus size={14} /></button>
                        <span className="font-bold text-sm w-4 text-center">{qty}</span>
                        <button onClick={() => handleQtyChange(item._id, 1)} className="p-1 hover:text-orange-400 transition-colors"><Plus size={14} /></button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Floating Cart Bar */}
      {totalItems > 0 && (
        <div className="fixed bottom-6 left-0 right-0 px-4 z-40 max-w-md mx-auto">
          <button 
            onClick={handlePlaceOrder}
            className="w-full bg-slate-900 text-white rounded-2xl p-4 shadow-xl shadow-slate-900/20 flex items-center justify-between group active:scale-[0.98] transition-all"
          >
            <div className="flex items-center gap-3">
              <div className="bg-slate-800 w-10 h-10 rounded-full flex items-center justify-center font-bold text-orange-400">
                {totalItems}
              </div>
              <div className="text-left">
                <p className="text-xs text-slate-400 font-medium">Total</p>
                <p className="font-bold text-lg leading-none">₹{totalPrice}</p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 font-bold text-white pr-2 group-hover:text-orange-400 transition-colors">
              Place Order <ChevronRight size={20} />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
