const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { getClubs, getClub, createClub, updateClub, deleteClub, toggleJoinClub, getMyClubs } = require('../controllers/clubController');
const { protect, authorize } = require('../middleware/auth');

const clubValidation = [
  body('clubName').notEmpty().trim().withMessage('Club name is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('category').notEmpty().withMessage('Category is required'),
];

/**
 * @swagger
 * /api/clubs:
 *   get:
 *     summary: Get all approved clubs
 *     tags: [Clubs]
 *     security: []
 *     parameters:
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *     responses:
 *       200: { description: List of clubs }
 */
router.get('/', getClubs);
router.get('/my-clubs', protect, getMyClubs);

/**
 * @swagger
 * /api/clubs/{id}:
 *   get:
 *     summary: Get single club
 *     tags: [Clubs]
 *     security: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Club details }
 */
router.get('/:id', getClub);

/**
 * @swagger
 * /api/clubs:
 *   post:
 *     summary: Create a club
 *     tags: [Clubs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [clubName, description, category]
 *             properties:
 *               clubName: { type: string }
 *               description: { type: string }
 *               category: { type: string }
 *     responses:
 *       201: { description: Club created }
 */
router.post('/', protect, authorize('clubAdmin', 'superAdmin'), clubValidation, createClub);
router.put('/:id', protect, authorize('clubAdmin', 'superAdmin'), updateClub);
router.delete('/:id', protect, authorize('clubAdmin', 'superAdmin'), deleteClub);
router.post('/join/:id', protect, toggleJoinClub);

module.exports = router;
