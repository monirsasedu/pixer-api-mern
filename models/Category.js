import mongoose from 'mongoose';

const CategorySchema = new mongoose.Schema({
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
  details: {
    type: String,
    default: '',
  },
  type: {
    id: mongoose.Schema.Types.ObjectId,
    name: String,
    slug: String,
  },
  parent_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    default: null,
  },
  parent: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  children: [
    {
      type: mongoose.Schema.Types.Mixed
    }
  ]
}, {
  timestamps: true
});

export default mongoose.model('Category', CategorySchema);
