import mongoose from 'mongoose';

const OrderItemSchema = new mongoose.Schema({
    name: String,
    qty: Number,
    price: Number,
    menuItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' }
});

const OrderSchema = new mongoose.Schema({
    customerName: { type: String, default: 'Guest' },
    orderNumber: { type: String, required: true },
    type: { type: String, enum: ['dine-in', 'takeaway'], required: true },
    status: {
        type: String,
        enum: ['new', 'preparing', 'ready', 'completed'],
        default: 'new'
    },
    items: [OrderItemSchema],
    totalAmount: Number,
    isPaid: { type: Boolean, default: false },
    timestamp: { type: Date, default: Date.now }
});

export default mongoose.model('Order', OrderSchema);
