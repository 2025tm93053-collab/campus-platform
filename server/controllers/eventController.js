const { validationResult } = require('express-validator');
const Event = require('../models/Event');
const User = require('../models/User');

// @desc    Get all events
// @route   GET /api/events
// @access  Public
const getEvents = async (req, res, next) => {
  try {
    const { search, category, status, page = 1, limit = 12 } = req.query;
    const query = { isPublic: true };

    if (search) query.title = { $regex: search, $options: 'i' };
    if (category && category !== 'All') query.category = category;
    if (status && status !== 'All') query.status = status;

    const skip = (page - 1) * limit;
    const total = await Event.countDocuments(query);
    const events = await Event.find(query)
      .populate('createdBy', 'name email avatar')
      .populate('club', 'clubName logo')
      .sort({ date: 1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({
      success: true,
      events,
      pagination: { total, page: Number(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single event
// @route   GET /api/events/:id
// @access  Public
const getEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id)
      .populate('createdBy', 'name email avatar')
      .populate('club', 'clubName logo')
      .populate('registrations.user', 'name email avatar');

    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    res.json({ success: true, event });
  } catch (error) {
    next(error);
  }
};

// @desc    Create event
// @route   POST /api/events
// @access  Private (clubAdmin, superAdmin)
const createEvent = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const event = await Event.create({ ...req.body, createdBy: req.user._id });
    res.status(201).json({ success: true, message: 'Event created successfully', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/events/:id
// @access  Private
const updateEvent = async (req, res, next) => {
  try {
    let event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (req.user.role !== 'superAdmin' && event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    event = await Event.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, message: 'Event updated', event });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/events/:id
// @access  Private
const deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });

    if (req.user.role !== 'superAdmin' && event.createdBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }

    await event.deleteOne();
    res.json({ success: true, message: 'Event deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Register / Unregister for event
// @route   POST /api/events/register/:id
// @access  Private
const toggleEventRegistration = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.status === 'cancelled') {
      return res.status(400).json({ success: false, message: 'Event is cancelled' });
    }

    const isRegistered = event.registrations.some(r => r.user.toString() === req.user._id.toString());

    if (isRegistered) {
      await Event.findByIdAndUpdate(req.params.id, { $pull: { registrations: { user: req.user._id } } });
      await User.findByIdAndUpdate(req.user._id, { $pull: { registeredEvents: req.params.id } });
      return res.json({ success: true, message: 'Unregistered from event', registered: false });
    } else {
      if (event.capacity > 0 && event.registrations.length >= event.capacity) {
        return res.status(400).json({ success: false, message: 'Event is at full capacity' });
      }
      await Event.findByIdAndUpdate(req.params.id, { $push: { registrations: { user: req.user._id } } });
      await User.findByIdAndUpdate(req.user._id, { $addToSet: { registeredEvents: req.params.id } });
      return res.json({ success: true, message: 'Registered for event', registered: true });
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get my events (created)
// @route   GET /api/events/my-events
// @access  Private
const getMyEvents = async (req, res, next) => {
  try {
    const events = await Event.find({ createdBy: req.user._id }).sort({ date: 1 });
    res.json({ success: true, events });
  } catch (error) {
    next(error);
  }
};

module.exports = { getEvents, getEvent, createEvent, updateEvent, deleteEvent, toggleEventRegistration, getMyEvents };
