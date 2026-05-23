import mongoose from 'mongoose';

const ProductSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  slug: {
    type: String,
    required: true,
    unique: true,
  },
  description: {
    type: String,
    default: '',
  },
  price: {
    type: Number,
    required: true,
  },
  sale_price: {
    type: Number,
    default: null,
  },
  image: {
    id: String,
    original: String,
    thumbnail: String,
  },
  gallery: [
    {
      id: String,
      original: String,
      thumbnail: String,
    }
  ],
  type: {
    id: mongoose.Schema.Types.ObjectId,
    name: String,
    slug: String,
  },
  shop: {
    id: String,
    name: String,
    slug: String,
  },
  categories: [
    {
      id: mongoose.Schema.Types.ObjectId,
      name: String,
      slug: String,
    }
  ],
  tags: [
    {
      id: String,
      name: String,
      slug: String,
    }
  ],
  in_stock: {
    type: Number,
    default: 99,
  },
  ratings: {
    type: Number,
    default: 5,
  },
  total_reviews: {
    type: Number,
    default: 0,
  },
  is_external: {
    type: Boolean,
    default: false,
  },
  external_product_url: String,
  external_product_button_text: String,
}, {
  timestamps: true
});

export default mongoose.model('Product', ProductSchema);
