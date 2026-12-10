const router = require('express').Router();
const User = require('../models/User');
const Property = require('../models/Property');
const Booking = require('../models/Booking');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect, adminOnly);


router.get('/stats', async (req, res) => {
  try {
    const [totalProperties, availableProperties, totalUsers, totalBookings] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ available: true }),
      User.countDocuments({ role: 'customer' }),
      Booking.countDocuments()
    ]);

    const grouped = await Booking.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]);
    const byStatus = { pending: 0, approved: 0, rejected: 0, cancelled: 0 };
    grouped.forEach((g) => (byStatus[g._id] = g.count));

    const recent = await Booking.find()
      .populate('user', 'name email')
      .populate('property', 'title location')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({ totalProperties, availableProperties, totalUsers, totalBookings, byStatus, recent });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get('/users', async (req, res) => {
  try {
    const users = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 }).lean();
    const counts = await Booking.aggregate([{ $group: { _id: '$user', count: { $sum: 1 } } }]);
    const map = {};
    counts.forEach((c) => (map[c._id.toString()] = c.count));
    users.forEach((u) => (u.bookingCount = map[u._id.toString()] || 0));
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get('/bookings', async (req, res) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    const bookings = await Booking.find(filter)
      .populate('user', 'name email phone')
      .populate('property', 'title location rent available')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.put('/bookings/:id', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status !== 'pending') {
      return res.status(400).json({ message: `This request is already ${booking.status}` });
    }

    if (status === 'approved') {
      const property = await Property.findById(booking.property);
      if (!property || !property.available) {
        return res.status(400).json({ message: 'Property is not available anymore' });
      }
      property.available = false;
      await property.save();

      // other people waiting on the same place get rejected automatically
      await Booking.updateMany(
        { property: booking.property, status: 'pending', _id: { $ne: booking._id } },
        { status: 'rejected' }
      );
    }

    booking.status = status;
    await booking.save();
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
