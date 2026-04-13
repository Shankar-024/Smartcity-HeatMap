const express = require('express');
const router = express.Router();
const { createComplaint, getMyComplaints, getComplaint, deleteComplaint, upvoteComplaint, getHeatmap } = require('../controllers/complaintController');
const { protect } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

router.get('/heatmap', getHeatmap); // public
router.use(protect);
router.route('/').get(getMyComplaints).post(upload.array('images', 5), createComplaint);
router.route('/:id').get(getComplaint).delete(deleteComplaint);
router.post('/:id/upvote', upvoteComplaint);

module.exports = router;
