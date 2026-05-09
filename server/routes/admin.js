const express = require('express');
const router = express.Router();
const { getUsers, updateUser, deleteUser, getAllClubs, approveClub, deleteClub, getAnalytics } = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

// All admin routes require superAdmin
router.use(protect, authorize('superAdmin'));

router.get('/analytics', getAnalytics);
router.get('/users', getUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.get('/clubs', getAllClubs);
router.put('/clubs/:id/approval', approveClub);
router.delete('/clubs/:id', deleteClub);

module.exports = router;
