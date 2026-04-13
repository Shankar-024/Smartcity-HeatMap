const Complaint = require('../models/Complaint');
const { cloudinary } = require('../config/cloudinary');

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

exports.createComplaint = wrap(async (req, res) => {
  const { title, description, category, priority, address, landmark, pincode, city, district, state, latitude, longitude } = req.body;

  if (!latitude || !longitude)
    return res.status(400).json({ success: false, message: 'Location coordinates are required. Use GPS or enter a pincode.' });
  if (!address)
    return res.status(400).json({ success: false, message: 'Address is required' });
  if (pincode && !/^\d{6}$/.test(pincode))
    return res.status(400).json({ success: false, message: 'Pincode must be exactly 6 digits' });

  const images = (req.files || []).map(f => ({ url: f.path, publicId: f.filename }));

  const complaint = await Complaint.create({
    title: title.trim(),
    description: description.trim(),
    category,
    priority: priority || 'Medium',
    images,
    location: {
      type: 'Point',
      coordinates: [parseFloat(longitude), parseFloat(latitude)],
      address: address.trim(),
      landmark: landmark?.trim() || '',
      pincode: pincode?.trim() || '',
      city: city?.trim() || '',
      district: district?.trim() || '',
      state: state?.trim() || '',
    },
    user: req.user._id,
    statusHistory: [{ status: 'Pending', updatedBy: req.user._id, comment: 'Complaint submitted by citizen' }],
  });

  await complaint.populate('user', 'name email phone');
  res.status(201).json({ success: true, complaint });
});

exports.getMyComplaints = wrap(async (req, res) => {
  const { status, category, page = 1, limit = 10, search, sort = '-createdAt' } = req.query;
  const query = { user: req.user._id };
  if (status)   query.status = status;
  if (category) query.category = category;
  if (search)   query.$or = [
    { title: { $regex: search, $options: 'i' } },
    { 'location.pincode': { $regex: search, $options: 'i' } },
    { 'location.address': { $regex: search, $options: 'i' } },
  ];
  const total = await Complaint.countDocuments(query);
  const complaints = await Complaint.find(query).sort(sort).skip((page-1)*+limit).limit(+limit).populate('user','name');
  res.json({ success: true, complaints, pagination: { total, page: +page, pages: Math.ceil(total/+limit) } });
});

exports.getComplaint = wrap(async (req, res) => {
  const c = await Complaint.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('statusHistory.updatedBy', 'name role department');
  if (!c) return res.status(404).json({ success: false, message: 'Complaint not found' });
  if (c.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Access denied' });
  c.viewCount += 1;
  await c.save({ validateBeforeSave: false });
  res.json({ success: true, complaint: c });
});

exports.deleteComplaint = wrap(async (req, res) => {
  const c = await Complaint.findById(req.params.id);
  if (!c) return res.status(404).json({ success: false, message: 'Not found' });
  if (c.user.toString() !== req.user._id.toString() && req.user.role !== 'admin')
    return res.status(403).json({ success: false, message: 'Access denied' });
  for (const img of c.images) {
    if (img.publicId) await cloudinary.uploader.destroy(img.publicId).catch(() => {});
  }
  await c.deleteOne();
  res.json({ success: true, message: 'Complaint deleted' });
});

exports.upvoteComplaint = wrap(async (req, res) => {
  const c = await Complaint.findById(req.params.id);
  if (!c) return res.status(404).json({ success: false, message: 'Not found' });
  const idx = c.upvotes.indexOf(req.user._id);
  if (idx > -1) c.upvotes.splice(idx, 1);
  else c.upvotes.push(req.user._id);
  await c.save({ validateBeforeSave: false });
  res.json({ success: true, upvotes: c.upvotes.length, upvoted: idx === -1 });
});

exports.getHeatmap = wrap(async (req, res) => {
  const complaints = await Complaint.find({}, 'location.coordinates category status priority');
  const points = complaints.map(c => ({
    lat: c.location.coordinates[1],
    lng: c.location.coordinates[0],
    category: c.category,
    status: c.status,
    priority: c.priority,
    intensity: { Critical: 1.0, High: 0.75, Medium: 0.5, Low: 0.25 }[c.priority] || 0.5,
  }));
  res.json({ success: true, points });
});
