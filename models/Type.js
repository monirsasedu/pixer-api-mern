import mongoose from 'mongoose';

const TypeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  icon: {
    type: String,
    default: '',
  },
  promotional_sliders: [
    {
      id: String,
      original: String,
      thumbnail: String,
    }
  ],
  settings: {
    layoutType: { type: String, default: 'minimal' },
    productCard: { type: String, default: 'helium' },
  },
  banners: [
    {
      id: String,
      title: String,
      description: String,
      image: {
        id: String,
        original: String,
        thumbnail: String,
      }
    }
  ]
}, {
  timestamps: true
});

export default mongoose.model('Type', TypeSchema);
