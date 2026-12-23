const express = require('express');
const {
  getContacts,
  getContact,
  createContact,
  updateContact,
  deleteContact,
} = require('../controllers/contactController');
const { protect } = require('../middleware/auth');
const { contactRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', protect, getContacts);
router.get('/:id', protect, getContact);
router.post('/', contactRules, createContact);
router.put('/:id', protect, updateContact);
router.delete('/:id', protect, deleteContact);

module.exports = router;
