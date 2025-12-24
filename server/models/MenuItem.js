import mongoose from 'mongoose';

const MenuItemSchema = new mongoose.Schema({
    name: { type: String, required: true },
    price: { type: Number, required: true },
    description: String,
    category: String,
    image: String,
    isAvailable: { type: Boolean, default: true }
});

export default mongoose.model('MenuItem', MenuItemSchema);
