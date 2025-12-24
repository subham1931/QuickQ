import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import MenuItem from './models/MenuItem.js';
import Order from './models/Order.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST", "PATCH"]
    }
});

app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/quickq')
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

// --- ROUTES ---

// Get Menu
app.get('/api/menu', async (req, res) => {
    try {
        const menu = await MenuItem.find();
        res.json(menu);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Seed Menu (Helper)
app.post('/api/seed-menu', async (req, res) => {
    try {
        await MenuItem.deleteMany({});
        const menuItems = [
            {
                name: "Chicken Biryani",
                price: 180,
                description: "Aromatic basmati rice with tender chicken pieces and special spices.",
                category: "Main",
                image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=60"
            },
            {
                name: "Mutton Biryani",
                price: 240,
                description: "Rich and flavorful biryani cooked with succulent mutton chunks.",
                category: "Main",
                image: "https://images.unsplash.com/photo-1630851840633-f96999247032?w=800&auto=format&fit=crop&q=60"
            },
            {
                name: "Paneer Biryani",
                price: 160,
                description: "Perfectly marinated paneer cubes layered with saffron rice.",
                category: "Veg",
                image: "https://images.unsplash.com/photo-1596797038530-2c107229654b?w=800&auto=format&fit=crop&q=60"
            },
            {
                name: "Chicken 65",
                price: 120,
                description: "Spicy, deep-fried chicken starter tempered with curry leaves.",
                category: "Starter",
                image: "https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=800&auto=format&fit=crop&q=60"
            },
            {
                name: "Thums Up",
                price: 40,
                description: "Chilled soft drink.",
                category: "Drinks",
                image: "https://images.unsplash.com/photo-1629203851122-3726ecdf080e?w=800&auto=format&fit=crop&q=60"
            }
        ];
        await MenuItem.insertMany(menuItems);
        res.json({ message: "Menu seeded!" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Place Order
app.post('/api/orders', async (req, res) => {
    try {
        const { items, type, totalAmount } = req.body;
        const count = await Order.countDocuments();
        const orderNumber = (count + 1).toString().padStart(2, '0');

        const newOrder = new Order({
            orderNumber,
            customerName: `Order #${orderNumber}`,
            type,
            items,
            totalAmount
        });

        await newOrder.save();

        // Notify sellers
        io.emit('order-new', newOrder);

        res.status(201).json(newOrder);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Active Orders
app.get('/api/orders', async (req, res) => {
    try {
        // Return all orders for now, or filter by status != completed if list gets too long
        const orders = await Order.find({ status: { $ne: 'completed_archived' } }).sort({ timestamp: -1 });
        res.json(orders);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get Single Order by Order Number
app.get('/api/orders/:orderNumber', async (req, res) => {
    try {
        const order = await Order.findOne({ orderNumber: req.params.orderNumber });
        if (!order) return res.status(404).json({ error: "Order not found" });
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Order Status
app.patch('/api/orders/:id/status', async (req, res) => {
    try {
        const { status } = req.body;
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!order) return res.status(404).json({ error: "Order not found" });

        io.emit('order-updated', order);
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Mark Order as Paid
app.patch('/api/orders/:id/pay', async (req, res) => {
    try {
        const order = await Order.findByIdAndUpdate(
            req.params.id,
            { isPaid: true },
            { new: true }
        );
        if (!order) return res.status(404).json({ error: "Order not found" });
        io.emit('order-updated', order);
        res.json(order);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


// Socket Connection
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);
    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
