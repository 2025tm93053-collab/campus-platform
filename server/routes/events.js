const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getEvents, getEvent, createEvent, updateEvent, deleteEvent, toggleEventRegistration, getMyEvents } = require('../controllers/eventController');
const { protect, authorize } = require('../middleware/auth');

const eventValidation = [
  body('title').notEmpty().trim().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('venue').notEmpty().withMessage('Venue is required'),
  body('category').notEmpty().withMessage('Category is required'),
];

router.get('/', getEvents);
router.get('/my-events', protect, getMyEvents);
router.get('/:id', getEvent);
router.post('/', protect, authorize('clubAdmin', 'superAdmin'), eventValidation, createEvent);
router.put('/:id', protect, authorize('clubAdmin', 'superAdmin'), updateEvent);
router.delete('/:id', protect, authorize('clubAdmin', 'superAdmin'), deleteEvent);
router.post('/register/:id', protect, toggleEventRegistration);

module.exports = router;
