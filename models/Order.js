import mongoose from 'mongoose';

const OrderSchema = new mongoose.Schema({
  tracking_number: {
    type: String,
    required: true,
    unique: true,
  },
  customer_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  amount: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  paid_total: {
    type: Number,
    required: true,
  },
  sales_tax: {
    type: Number,
    default: 0,
  },
  payment_gateway: {
    type: String,
    required: true,
  },
  payment_status: {
    type: String,
    default: 'payment-pending', // payment-pending, payment-success, payment-failed
  },
  order_status: {
    type: String,
    default: 'order-pending', // order-pending, order-completed, order-cancelled
  },
  products: [
    {
      product_id: mongoose.Schema.Types.ObjectId,
      name: String,
      slug: String,
      price: Number,
      order_quantity: Number,
      unit_price: Number,
      subtotal: Number,
      image: {
        id: String,
        original: String,
        thumbnail: String,
      }
    }
  ],
  manual_payment_transaction_id: {
    type: String,
    default: null,
  },
  manual_payment_proof: {
    type: mongoose.Schema.Types.Mixed,
    default: null,
  },
  manual_payment_note: {
    type: String,
    default: null,
  },
  manual_payment_approved_at: {
    type: Date,
    default: null,
  }
}, {
  timestamps: true
});

export default mongoose.model('Order', OrderSchema);
