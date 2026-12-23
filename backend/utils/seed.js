require('dotenv').config();
const connectDB = require('../config/db');
const Product = require('../models/Product');
const Recipe = require('../models/Recipe');
const Service = require('../models/Service');
const { products, services, recipes } = require('./seedData');

const seed = async () => {
  try {
    await connectDB();

    await Product.deleteMany();
    await Recipe.deleteMany();
    await Service.deleteMany();

    await Product.insertMany(products);
    await Recipe.insertMany(recipes);
    await Service.insertMany(services);

    console.log('Database seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
};

seed();
