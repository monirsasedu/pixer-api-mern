import mongoose from 'mongoose';

const SettingsSchema = new mongoose.Schema({
  language: {
    type: String,
    default: 'en',
    unique: true,
  },
  options: {
    type: mongoose.Schema.Types.Mixed,
    default: {
      siteTitle: 'Marvel',
      siteSubtitle: 'E-commerce platform',
      currency: 'USD',
      useEnableGateway: true,
      defaultPaymentGateway: 'stripe',
      paymentGateway: [
        { name: 'stripe', title: 'Stripe' },
        { name: 'paypal', title: 'Paypal' }
      ]
    }
  }
}, {
  timestamps: true
});

export default mongoose.model('Settings', SettingsSchema);
