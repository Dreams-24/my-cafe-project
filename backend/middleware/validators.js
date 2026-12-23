const { body } = require('express-validator');

exports.registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

exports.loginRules = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

exports.productRules = [
  body('name').trim().notEmpty().withMessage('Product name is required'),
  body('category').isIn(['lounge', 'drink', 'snack']).withMessage('Invalid category'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
  body('image').trim().notEmpty().withMessage('Image path is required'),
];

exports.recipeRules = [
  body('name').trim().notEmpty().withMessage('Recipe name is required'),
  body('slug').trim().notEmpty().withMessage('Slug is required'),
  body('image').trim().notEmpty().withMessage('Image is required'),
  body('process').trim().notEmpty().withMessage('Process is required'),
  body('ingredients').trim().notEmpty().withMessage('Ingredients are required'),
];

exports.serviceRules = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
];

exports.orderRules = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('total').isFloat({ min: 0 }).withMessage('Valid total is required'),
];

exports.contactRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('message').trim().notEmpty().withMessage('Message is required'),
];

exports.reservationRules = [
  body('customerName').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('price').isFloat({ min: 0 }).withMessage('Valid price is required'),
];
