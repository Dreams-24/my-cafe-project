const express = require('express');
const {
  getRecipes,
  getRecipe,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} = require('../controllers/recipeController');
const { protect } = require('../middleware/auth');
const { recipeRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', getRecipes);
router.get('/:id', getRecipe);
router.post('/', protect, recipeRules, createRecipe);
router.put('/:id', protect, recipeRules, updateRecipe);
router.delete('/:id', protect, deleteRecipe);

module.exports = router;
