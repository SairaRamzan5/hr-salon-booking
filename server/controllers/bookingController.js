const Booking = require('../models/Booking');
const Service = require('../models/Service');
const salon = require('../config/salon');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

// Number of non-cancelled bookings overlapping [start, end) on a date
async function overlapping(date, start, end, excludeId) {
  const bookings = await Booking.find({
    date,
    status: { $ne: 'cancelled' },
    ...(excludeId ? { _id: { $ne: excludeId } } : {}),
  });
  return bookings.filter((b) => {
    const bs = salon.toMinutes(b.startTime);
    const be = salon.toMinutes(b.endTime);
    return bs < end && be > start;
  }).length;
}

const isPast = (date, startMins) => {
  const now = new Date();
  // use server-local date to avoid a UTC off-by-one
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const localToday = `${y}-${m}-${d}`;
  if (date < localToday) return true;
  if (date === localToday) return startMins <= now.getHours() * 60 + now.getMinutes();
  return false;
};

// GET /api/bookings/availability?serviceId=&date=YYYY-MM-DD
exports.availability = async (req, res) => {
  try {
    const { serviceId, date } = req.query;
    if (!serviceId || !DATE_RE.test(date || '')) {
      return res.status(400).json({ message: 'serviceId and date (YYYY-MM-DD) are required' });
    }
    const service = await Service.findById(serviceId);
    if (!service || !service.active) return res.status(404).json({ message: 'Service not found' });

    const dayBookings = await Booking.find({ date, status: { $ne: 'cancelled' } });
    const slots = [];
    for (let start = salon.open; start + service.duration <= salon.close; start += salon.slot) {
      const end = start + service.duration;
      const busy = dayBookings.filter((b) => {
        const bs = salon.toMinutes(b.startTime);
        const be = salon.toMinutes(b.endTime);
        return bs < end && be > start;
      }).length;
      slots.push({
        time: salon.toHHMM(start),
        available: busy < salon.staff && !isPast(date, start),
      });
    }
    res.json({ date, duration: service.duration, slots });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/bookings
exports.create = async (req, res) => {
  try {
    const { serviceId, date, startTime, notes } = req.body;
    if (!serviceId || !DATE_RE.test(date || '') || !TIME_RE.test(startTime || '')) {
      return res.status(400).json({ message: 'serviceId, date and startTime are required' });
    }
    const service = await Service.findById(serviceId);
    if (!service || !service.active) return res.status(404).json({ message: 'Service not found' });

    const start = salon.toMinutes(startTime);
    const end = start + service.duration;

    if (start < salon.open || end > salon.close) {
      return res.status(400).json({ message: 'Selected time is outside opening hours' });
    }
    if (isPast(date, start)) {
      return res.status(400).json({ message: 'Cannot book a time in the past' });
    }
    if ((await overlapping(date, start, end)) >= salon.staff) {
      return res.status(409).json({ message: 'That slot was just taken. Please pick another time.' });
    }

    const booking = await Booking.create({
      user: req.user._id,
      service: service._id,
      date,
      startTime,
      endTime: salon.toHHMM(end),
      notes: notes || '',
    });
    await booking.populate('service');
    res.status(201).json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/bookings/mine
exports.mine = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('service')
      .sort({ date: -1, startTime: -1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/bookings/:id/cancel  (owner or admin)
exports.cancel = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    const isOwner = booking.user.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not allowed' });
    }
    if (['completed', 'cancelled'].includes(booking.status)) {
      return res.status(400).json({ message: `Booking already ${booking.status}` });
    }
    booking.status = 'cancelled';
    await booking.save();
    await booking.populate('service');
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ---- Admin ----

// GET /api/bookings?date=&status=
exports.all = async (req, res) => {
  try {
    const filter = {};
    if (req.query.date) filter.date = req.query.date;
    if (req.query.status) filter.status = req.query.status;
    const bookings = await Booking.find(filter)
      .populate('service')
      .populate('user', 'name email phone')
      .sort({ date: 1, startTime: 1 });
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PATCH /api/bookings/:id/status
exports.setStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const booking = await Booking.findByIdAndUpdate(req.params.id, { status }, { new: true })
      .populate('service')
      .populate('user', 'name email phone');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
