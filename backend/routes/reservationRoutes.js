const express = require('express');
const {
  getReservations,
  getReservation,
  createReservation,
  updateReservation,
  deleteReservation,
} = require('../controllers/reservationController');
const { protect } = require('../middleware/auth');
const { reservationRules } = require('../middleware/validators');

const router = express.Router();

router.get('/', protect, getReservations);
router.get('/:id', protect, getReservation);
router.post('/', reservationRules, createReservation);
router.put('/:id', protect, updateReservation);
router.delete('/:id', protect, deleteReservation);

module.exports = router;
