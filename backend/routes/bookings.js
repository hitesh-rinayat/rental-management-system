const router = require('express').Router();
const Booking = require('../models/Booking');
const Property = require('../models/Property');
const { protect } = require('../middleware/auth');


router.post('/', protect, async (req, res) => {
  try {
    if (req.user.role === 'admin') {
      return res.status(400).json({ message: 'Admin accounts cannot book properties' });
    }

    const { propertyId, moveInDate, months, message } = req.body;
    if (!propertyId || !moveInDate || !months) {
      return res.status(400).json({ message: 'Move-in date and duration are required' });
    }

    const property = await Property.findById(propertyId);
    if (!property) return res.status(404).json({ message: 'Property not found' });
    if (!property.available) return res.status(400).json({ message: 'This property is already rented out' });

    const already = await Booking.findOne({ user: req.user._id, property: propertyId, status: 'pending' });
    if (already) return res.status(400).json({ message: 'You already have a pending request for this property' });

    const booking = await Booking.create({
      user: req.user._id,
      property: propertyId,
      moveInDate,
      months,
      message
    });
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/my', protect, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('property', 'title location rent images address')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking || booking.user.toString() !== req.user._id.toString()) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Only pending requests can be cancelled' });
    }
    booking.status = 'cancelled';
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
