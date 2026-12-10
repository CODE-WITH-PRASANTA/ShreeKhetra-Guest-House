import Booking from "../models/Booking.js";

const ROOM_RATES = {
  "Deluxe AC Double Room": 2400,
  "Family Suite": 3200,
  "Standard Non-AC Room": 1200,
  "Sea View Room": 2800,
};

const nightsBetween = (a, b) => {
  const diff = Math.round(
    (new Date(`${b}T00:00:00`) - new Date(`${a}T00:00:00`)) / 86400000
  );
  return Math.max(1, diff || 1);
};

const generateCode = () =>
  `BK-${(Date.now().toString(36) + Math.random().toString(36).slice(2, 4))
    .toUpperCase()
    .slice(-7)}`;

export const getBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    const bookings = await Booking.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch bookings." });
  }
};

export const createBooking = async (req, res) => {
  try {
    const {
      code,
      name,
      phone,
      email = "",
      room = "Deluxe AC Double Room",
      roomsCount = 1,
      checkIn,
      checkOut,
      guests,
      adults = 2,
      children = 0,
      status = "pending",
      amount,
      paid = 0,
      source = "Check Availability",
    } = req.body;

    if (!name?.trim() || !phone?.trim() || !checkIn || !checkOut) {
      return res.status(400).json({
        message: "Name, mobile number, check-in, and check-out are required.",
      });
    }

    const numRooms = Math.max(1, Number(roomsCount) || 1);
    const numAdults = Math.max(1, Number(adults) || 2);
    const numChildren = Math.max(0, Number(children) || 0);
    const totalGuests = Math.max(1, Number(guests) || numAdults + numChildren);
    const rate = ROOM_RATES[room] || 2400;
    const computedAmount =
      amount !== undefined && Number(amount) > 0
        ? Number(amount)
        : rate * nightsBetween(checkIn, checkOut) * numRooms;

    const validStatuses = ["pending", "confirmed", "checked-in", "checked-out", "cancelled"];
    const finalStatus = validStatuses.includes(status) ? status : "pending";

    const booking = await Booking.create({
      code: code?.trim() || generateCode(),
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      room: room.trim() || "Deluxe AC Double Room",
      roomsCount: numRooms,
      checkIn,
      checkOut,
      guests: totalGuests,
      adults: numAdults,
      children: numChildren,
      status: finalStatus,
      amount: computedAmount,
      paid: Math.min(Math.max(0, Number(paid) || 0), computedAmount),
      source,
    });

    res.status(201).json({ message: "Booking created successfully.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create booking." });
  }
};

export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "checked-in", "checked-out", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status." });
    }

    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    res.json({ message: "Booking status updated.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update status." });
  }
};

export const markBookingPaid = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    booking.paid =
      req.body?.paid !== undefined ? Number(req.body.paid) : booking.amount;
    await booking.save();

    res.json({ message: "Payment updated.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update payment." });
  }
};

export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: "cancelled" },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    res.json({ message: "Booking cancelled.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to cancel booking." });
  }
};
