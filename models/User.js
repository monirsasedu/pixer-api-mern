import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    default: 'customer', // customer, admin, store_owner
  },
  permissions: {
    type: [String],
    default: ['customer'],
  },
  profile: {
    bio: String,
    contact: String,
    avatar: {
      id: String,
      original: String,
      thumbnail: String,
    },
  },
  wallet: {
    available_points: { type: Number, default: 0 },
    points_used: { type: Number, default: 0 },
    total_points: { type: Number, default: 0 },
    available_points_to_currency: { type: Number, default: 0 },
  },
}, {
  timestamps: true,
  toJSON: {
    transform(doc, ret) {
      delete ret.password;
      return ret;
    }
  }
});

// Pre-save password hashing
UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Password verification
UserSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model('User', UserSchema);
