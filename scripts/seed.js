import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

// Load environmental variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '../.env') });

// Import Models
import User from '../models/User.js';
import Settings from '../models/Settings.js';
import Type from '../models/Type.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const seedDatabase = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected! Purging existing database collections...');

    // Delete existing records
    await User.deleteMany({});
    await Settings.deleteMany({});
    await Type.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});

    console.log('Collections cleared. Seeding core users...');

    // 1. Seed Users (Admin & Customer)
    const admin = await User.create({
      name: 'Pixer Admin',
      email: 'admin@example.com',
      password: 'adminpassword123', // Will be hashed automatically by pre-save middleware
      role: 'super_admin',
      permissions: ['super_admin', 'store_owner', 'customer'],
      profile: {
        bio: 'Chief administrator of Pixer E-Commerce.',
        contact: '01700000000',
        avatar: {
          id: 'admin_avatar',
          original: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
          thumbnail: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80',
        }
      }
    });

    const customer = await User.create({
      name: 'Test Customer',
      email: 'customer@example.com',
      password: 'customerpassword123',
      role: 'customer',
      permissions: ['customer'],
      profile: {
        bio: 'Loyal customer of Pixer.',
        contact: '01711111111',
      }
    });

    console.log('Users seeded successfully. Seeding site settings...');

    // 2. Seed Settings
    const settings = await Settings.create({
      language: 'en',
      options: {
        siteTitle: 'Marvel Store',
        siteSubtitle: 'Your Ultimate E-Commerce Destination',
        currency: 'USD',
        useEnableGateway: true,
        defaultPaymentGateway: 'manual_payment',
        paymentGateway: [
          { name: 'stripe', title: 'Stripe' },
          { name: 'manual_payment', title: 'Manual Payment' }
        ],
        // Newly introduced dynamic manual payment details
        manualPaymentDescription: 'Please send order amount to any of our merchant numbers below, and upload the transaction ID along with payment proof.',
        bkashNumber: '01712345678',
        nagadNumber: '01812345678',
        rocketNumber: '01912345678'
      }
    });

    console.log('Settings seeded. Seeding layout types...');

    // 3. Seed Layout Type
    const type = await Type.create({
      name: 'Digital',
      slug: 'digital',
      icon: 'Computer',
      settings: {
        layoutType: 'minimal',
        productCard: 'helium',
      },
      banners: [
        {
          id: 'banner_1',
          title: 'Premium E-Commerce Platform',
          description: 'Get high-quality digital products, scripts, and layout packages in a single click.',
          image: {
            id: 'banner_img_1',
            original: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=1200&q=80',
            thumbnail: 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=600&q=80',
          }
        }
      ]
    });

    console.log('Layout types seeded. Seeding shop categories...');

    // 4. Seed Categories
    const softwareCat = await Category.create({
      name: 'Software',
      slug: 'software',
      icon: 'Code',
      details: 'Desktop and cloud software applications',
      type: { id: type._id, name: type.name, slug: type.slug }
    });

    const graphicsCat = await Category.create({
      name: 'Graphics Design',
      slug: 'graphics-design',
      icon: 'Brush',
      details: 'Premium templates, vectors, and design assets',
      type: { id: type._id, name: type.name, slug: type.slug }
    });

    console.log('Categories seeded. Seeding layout products...');

    // 5. Seed Products
    const productsData = [
      {
        name: 'Laravel Admin Panel Template',
        slug: 'laravel-admin-panel-template',
        description: 'Complete backend dashboard architecture built with Laravel and TailwindCSS.',
        price: 49,
        sale_price: 39,
        image: {
          id: 'prod_img_1',
          original: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=600&q=80',
          thumbnail: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=300&q=80',
        },
        type: { id: type._id, name: type.name, slug: type.slug },
        categories: [{ id: softwareCat._id, name: softwareCat.name, slug: softwareCat.slug }],
        in_stock: 99,
        ratings: 5,
        total_reviews: 1,
      },
      {
        name: 'Figma Landing Page UI Kit',
        slug: 'figma-landing-page-ui-kit',
        description: 'High-converting design templates and layouts for modern landing pages.',
        price: 25,
        sale_price: null,
        image: {
          id: 'prod_img_2',
          original: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
          thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=300&q=80',
        },
        type: { id: type._id, name: type.name, slug: type.slug },
        categories: [{ id: graphicsCat._id, name: graphicsCat.name, slug: graphicsCat.slug }],
        in_stock: 120,
        ratings: 4.8,
        total_reviews: 3,
      },
      {
        name: 'React + Node.js Starter Kit',
        slug: 'react-node-starter-kit',
        description: 'Fully configured SaaS boilerplates using JWT logins and clean directory setups.',
        price: 99,
        sale_price: 79,
        image: {
          id: 'prod_img_3',
          original: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=600&q=80',
          thumbnail: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=300&q=80',
        },
        type: { id: type._id, name: type.name, slug: type.slug },
        categories: [{ id: softwareCat._id, name: softwareCat.name, slug: softwareCat.slug }],
        in_stock: 50,
        ratings: 5,
        total_reviews: 8,
      }
    ];

    await Product.create(productsData);
    console.log('Products seeded successfully!');
    
    console.log('\n======================================================');
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY!');
    console.log('======================================================');
    console.log('🔑 Credentials to Log In:');
    console.log('------------------------------------------------------');
    console.log('🧑‍💼 Admin Account:');
    console.log('   - Email:    admin@example.com');
    console.log('   - Password: adminpassword123');
    console.log('------------------------------------------------------');
    console.log('🧑 Customer Account:');
    console.log('   - Email:    customer@example.com');
    console.log('   - Password: customerpassword123');
    console.log('======================================================\n');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error.message);
    process.exit(1);
  }
};

seedDatabase();
