const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    minlength: [10, 'Title must be at least 10 characters'],
    maxlength: [120, 'Title cannot exceed 120 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    minlength: [20, 'Description must be at least 20 characters'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Roads & Potholes', 'Water Supply', 'Garbage & Sanitation', 'Electricity',
           'Drainage & Sewage', 'Public Safety', 'Parks & Recreation', 'Noise Pollution', 'Other'],
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected'],
    default: 'Pending',
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium',
  },
  images: [{ url: String, publicId: String }],
  location: {
    type: { type: String, enum: ['Point'], default: 'Point' },
    coordinates: { type: [Number], required: [true, 'Coordinates required'] }, // [lng, lat]
    address: { type: String, required: [true, 'Address is required'] },
    landmark: String,
    pincode: {
      type: String,
      match: [/^\d{6}$/, 'Pincode must be 6 digits'],
    },
    city: String,
    district: String,
    state: String,
  },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  statusHistory: [{
    status: String,
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    comment: String,
    timestamp: { type: Date, default: Date.now },
  }],
  adminComment: String,
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  viewCount: { type: Number, default: 0 },
  resolvedAt: Date,
}, { timestamps: true });

complaintSchema.index({ location: '2dsphere' });
complaintSchema.index({ status: 1, createdAt: -1 });
complaintSchema.index({ user: 1, createdAt: -1 });
complaintSchema.index({ 'location.pincode': 1 });
complaintSchema.index({ priority: 1, status: 1 });

module.exports = mongoose.model('Complaint', complaintSchema);
