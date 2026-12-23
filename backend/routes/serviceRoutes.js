const express = require('express');
const {
  getServices,
  getService,
  createService,
  updateService,
  deleteService,
} = require('../controllers/serviceController');
const { protect } = require('../middleware/auth');
const { serviceRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', getServices);
router.get('/:id', getService);
router.post('/', protect, serviceRules, createService);
router.put('/:id', protect, serviceRules, updateService);
router.delete('/:id', protect, deleteService);

module.exports = router;
