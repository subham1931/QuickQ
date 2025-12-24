export const MENU_ITEMS = [
    {
        id: 1,
        name: "Chicken Biryani",
        price: 180,
        description: "Aromatic basmati rice with tender chicken pieces and special spices.",
        category: "Main",
        image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=60"
    },
    {
        id: 2,
        name: "Mutton Biryani",
        price: 240,
        description: "Rich and flavorful biryani cooked with succulent mutton chunks.",
        category: "Main",
        image: "https://images.unsplash.com/photo-1630851840633-f96999247032?w=800&auto=format&fit=crop&q=60"
    },
    {
        id: 3,
        name: "Paneer Biryani",
        price: 160,
        description: "Perfectly marinated paneer cubes layered with saffron rice.",
        category: "Veg",
        image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800&auto=format&fit=crop&q=60"
    },
    {
        id: 4,
        name: "Chicken 65",
        price: 120,
        description: "Spicy, deep-fried chicken starter tempered with curry leaves.",
        category: "Starter",
        image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&auto=format&fit=crop&q=60"
    },
    {
        id: 5,
        name: "Thums Up",
        price: 40,
        description: "Chilled soft drink.",
        category: "Drinks",
        image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800&auto=format&fit=crop&q=60"
    }
];

// Mock initial orders
export const INITIAL_ORDERS = [
    {
        id: "23",
        customerName: "Order #23",
        type: "Dine-in",
        status: "new", // new, preparing, ready, completed
        items: [
            { name: "Chicken Biryani", qty: 2, price: 180 },
            { name: "Thums Up", qty: 1, price: 40 }
        ],
        total: 400,
        timestamp: new Date().toISOString()
    },
    {
        id: "24",
        customerName: "Order #24",
        type: "Takeaway",
        status: "preparing",
        items: [
            { name: "Mutton Biryani", qty: 1, price: 240 }
        ],
        total: 240,
        timestamp: new Date().toISOString()
    }
];
