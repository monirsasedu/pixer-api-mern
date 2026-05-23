import express from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Helper to generate tracking number
const generateTrackingNumber = () => {
  return 'MARVEL-' + Math.floor(100000 + Math.random() * 900000);
};

// @desc    Verify checkout order details
// @route   POST /orders/checkout/verify
router.post('/checkout/verify', async (req, res) => {
  try {
    // Pixer checkout validation - we simply return standard taxes & shipping cost
    res.json({
      total_tax: 0,
      shipping_charge: 0,
      unavailable_products: [],
      wallet_currency: 0,
      wallet_amount: 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Create a new order
// @route   POST /orders
router.post('/', protect, async (req, res) => {
  const {
    amount,
    total,
    paid_total,
    sales_tax,
    payment_gateway,
    products,
    manual_payment_transaction_id,
    manual_payment_proof,
    manual_payment_note,
  } = req.body;

  try {
    const trackingNumber = generateTrackingNumber();

    // Map order products pivot detail structures
    const orderProducts = await Promise.all(
      products.map(async (p) => {
        const prod = await Product.findById(p.product_id);
        return {
          product_id: p.product_id,
          name: prod ? prod.name : 'Unknown Product',
          slug: prod ? prod.slug : '',
          price: p.unit_price,
          order_quantity: p.order_quantity,
          unit_price: p.unit_price,
          subtotal: p.subtotal,
          image: prod ? prod.image : null,
        };
      })
    );

    const order = await Order.create({
      tracking_number: trackingNumber,
      customer_id: req.user._id,
      amount,
      total,
      paid_total,
      sales_tax: sales_tax || 0,
      payment_gateway,
      payment_status: payment_gateway === 'MANUAL_PAYMENT' ? 'payment-pending' : 'payment-success',
      order_status: 'order-pending',
      products: orderProducts,
      manual_payment_transaction_id: manual_payment_transaction_id || null,
      manual_payment_proof: manual_payment_proof || null,
      manual_payment_note: manual_payment_note || null,
    });

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get all orders
// @route   GET /orders
router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role !== 'admin' ? { customer_id: req.user._id } : {};
    const orders = await Order.find(query).sort({ createdAt: -1 });
    
    res.json({
      data: orders,
      current_page: 1,
      first_page_url: '',
      from: 1,
      last_page: 1,
      last_page_url: '',
      links: [],
      next_page_url: null,
      path: '',
      per_page: 100,
      prev_page_url: null,
      to: orders.length,
      total: orders.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Get single order by tracking number
// @route   GET /orders/:tracking_number
router.get('/:tracking_number', async (req, res) => {
  try {
    const order = await Order.findOne({ tracking_number: req.params.tracking_number });
    if (!order) {
      return res.status(404).json({ message: 'Order tracking number not found' });
    }
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
