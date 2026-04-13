const Complaint = require('../models/Complaint');
const User = require('../models/User');

const wrap = fn => (req, res, next) => fn(req, res, next).catch(next);

// ─── Real dashboard stats ─────────────────────────────────────────
exports.getStats = wrap(async (req, res) => {
  const now = new Date();
  const startOfMonth  = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek   = new Date(now); startOfWeek.setDate(now.getDate() - 7);
  const startOfToday  = new Date(now.setHours(0, 0, 0, 0));

  const [
    total, pending, inProgress, resolved, rejected,
    totalUsers, totalAdmins,
    thisMonth, thisWeek, today,
    avgResolutionAgg, categoryStats, monthlyTrend, priorityStats, recentComplaints,
  ] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: 'Pending' }),
    Complaint.countDocuments({ status: 'In Progress' }),
    Complaint.countDocuments({ status: 'Resolved' }),
    Complaint.countDocuments({ status: 'Rejected' }),
    User.countDocuments({ role: 'user' }),
    User.countDocuments({ role: 'admin' }),
    Complaint.countDocuments({ createdAt: { $gte: startOfMonth } }),
    Complaint.countDocuments({ createdAt: { $gte: startOfWeek } }),
    Complaint.countDocuments({ createdAt: { $gte: startOfToday } }),
    // Average resolution time in hours
    Complaint.aggregate([
      { $match: { status: 'Resolved', resolvedAt: { $exists: true } } },
      { $project: { hours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 3600000] } } },
      { $group: { _id: null, avg: { $avg: '$hours' } } },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } } } },
      { $sort: { count: -1 } },
    ]),
    Complaint.aggregate([
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          total: { $sum: 1 },
          resolved: { $sum: { $cond: [{ $eq: ['$status', 'Resolved'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] } },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
      { $limit: 7 },
    ]),
    Complaint.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Complaint.find()
      .sort('-createdAt')
      .limit(8)
      .populate('user', 'name phone')
      .select('title status priority category location.city location.pincode createdAt user'),
  ]);

  const avgResolutionHours = avgResolutionAgg[0]?.avg
    ? Math.round(avgResolutionAgg[0].avg * 10) / 10
    : null;

  const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const formattedMonthly = monthlyTrend.map(m => ({
    month: `${MONTH_NAMES[m._id.month - 1]} '${String(m._id.year).slice(2)}`,
    total: m.total,
    resolved: m.resolved,
    pending: m.pending,
  }));

  res.json({
    success: true,
    stats: {
      total, pending, inProgress, resolved, rejected,
      totalUsers, totalAdmins,
      thisMonth, thisWeek, today,
      resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0,
      avgResolutionHours,
      categoryStats,
      monthlyTrend: formattedMonthly,
      priorityStats,
      recentComplaints,
    },
  });
});

// ─── Get all complaints (admin view) ─────────────────────────────
exports.getAllComplaints = wrap(async (req, res) => {
  const { status, category, priority, page = 1, limit = 15, search, sort = '-createdAt' } = req.query;
  const query = {};
  if (status)   query.status = status;
  if (category) query.category = category;
  if (priority) query.priority = priority;
  if (search)   query.$or = [
    { title: { $regex: search, $options: 'i' } },
    { 'location.address': { $regex: search, $options: 'i' } },
    { 'location.pincode': { $regex: search, $options: 'i' } },
    { 'location.city': { $regex: search, $options: 'i' } },
  ];
  const total = await Complaint.countDocuments(query);
  const complaints = await Complaint.find(query)
    .populate('user', 'name email phone')
    .populate('assignedTo', 'name department')
    .sort(sort).skip((page-1)*+limit).limit(+limit);
  res.json({ success: true, complaints, pagination: { total, page: +page, pages: Math.ceil(total/+limit) } });
});

// ─── Update status (Resolve / Reject / etc.) ─────────────────────
exports.updateStatus = wrap(async (req, res) => {
  const { status, comment, priority } = req.body;
  const validStatuses = ['Pending', 'In Progress', 'Resolved', 'Rejected'];
  if (!status || !validStatuses.includes(status))
    return res.status(400).json({ success: false, message: `Status must be one of: ${validStatuses.join(', ')}` });
  if (!comment || comment.trim().length < 5)
    return res.status(400).json({ success: false, message: 'Please provide a comment (min 5 characters) explaining the status update' });

  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ success: false, message: 'Complaint not found' });

  complaint.status = status;
  complaint.adminComment = comment.trim();
  if (priority) complaint.priority = priority;
  if (status === 'Resolved') complaint.resolvedAt = new Date();

  complaint.statusHistory.push({
    status,
    updatedBy: req.user._id,
    comment: comment.trim(),
    timestamp: new Date(),
  });

  await complaint.save();
  await complaint.populate('user', 'name email phone');
  await complaint.populate('statusHistory.updatedBy', 'name role department');
  res.json({ success: true, complaint, message: `Complaint ${status.toLowerCase()} successfully` });
});

// ─── Get alerts (Critical/High + Pending) ────────────────────────
exports.getAlerts = wrap(async (req, res) => {
  const alerts = await Complaint.find({
    priority: { $in: ['Critical', 'High'] },
    status: 'Pending',
  }).populate('user', 'name phone').sort('-createdAt').limit(15)
    .select('title priority category location.city location.address createdAt user');
  res.json({ success: true, alerts, count: alerts.length });
});

// ─── Users management ────────────────────────────────────────────
exports.getUsers = wrap(async (req, res) => {
  const { page = 1, limit = 20, search, role = 'user' } = req.query;
  const query = { role };
  if (search) query.$or = [
    { name: { $regex: search, $options: 'i' } },
    { email: { $regex: search, $options: 'i' } },
    { phone: { $regex: search, $options: 'i' } },
  ];
  const total = await User.countDocuments(query);
  const users = await User.find(query).sort('-createdAt').skip((page-1)*+limit).limit(+limit);
  res.json({ success: true, users, pagination: { total, page: +page, pages: Math.ceil(total/+limit) } });
});

exports.toggleUserStatus = wrap(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  if (user._id.toString() === req.user._id.toString())
    return res.status(400).json({ success: false, message: 'Cannot deactivate your own account' });
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, user, message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully` });
});
