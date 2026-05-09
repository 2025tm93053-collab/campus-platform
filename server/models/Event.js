const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Event title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [5000, 'Description cannot exceed 5000 characters'],
  },
  date: {
    type: Date,
    required: [true, 'Event date is required'],
  },
  endDate: {
    type: Date,
  },
  venue: {
    type: String,
    required: [true, 'Venue is required'],
    maxlength: [200, 'Venue cannot exceed 200 characters'],
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['Workshop', 'Seminar', 'Competition', 'Social', 'Cultural', 'Sports', 'Hackathon', 'Concert', 'Other'],
  },
  banner: {
    type: String,
    default: '',
  },
  capacity: {
    type: Number,
    default: 0, // 0 = unlimited
  },
  registrationFee: {
    type: Number,
    default: 0,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  club: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Club',
  },
  registrations: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    registeredAt: { type: Date, default: Date.now },
  }],
  status: {
    type: String,
    enum: ['upcoming', 'ongoing', 'completed', 'cancelled'],
    default: 'upcoming',
  },
  tags: [String],
  isPublic: { type: Boolean, default: true },
}, { timestamps: true });

// Virtual for registration count
eventSchema.virtual('registrationCount').get(function () {
  return this.registrations.length;
});

eventSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Event', eventSchema);
