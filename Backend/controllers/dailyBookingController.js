import DailyBooking from "../models/DailyBooking.js";

const ROOM_RATES = {
  "Standard Room": 1500,
  "Standard Non-AC Room": 1500,
  "Deluxe Room": 2500,
  "Deluxe AC Double Room": 2500,
  "Premium Room": 3200,
  "Sea View Room": 3200,
  "Family Room": 3800,
  "Family Suite": 3800,
  "Suite Room": 4500,
};

const nightsBetween = (checkIn, checkOut) => {
  const diff = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000);
  return Math.max(1, diff || 1);
};

export const getDailyBookings = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "all") {
      filter.status = req.query.status;
    }

    const bookings = await DailyBooking.find(filter)
      .sort({ checkIn: -1, createdAt: -1 })
      .lean();
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch daily bookings." });
  }
};

export const createDailyBooking = async (req, res) => {
  try {
    const {
      name,
      email = "",
      phone,
      room,
      checkIn,
      checkOut,
      guests = 2,
      status = "pending",
      amount,
      paid = 0,
      message = "",
      source = "Website",
    } = req.body;

    if (!name?.trim() || !phone?.trim() || !room?.trim() || !checkIn || !checkOut) {
      return res.status(400).json({
        message: "Name, phone, room type, check-in, and check-out are required.",
      });
    }

    const rate = ROOM_RATES[room.trim()] || 2500;
    const computedAmount =
      amount !== undefined && Number(amount) > 0
        ? Number(amount)
        : rate * nightsBetween(checkIn, checkOut);

    const validStatuses = ["pending", "confirmed", "checked-in", "checked-out", "cancelled"];
    const finalStatus = validStatuses.includes(status) ? status : "pending";

    const booking = await DailyBooking.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      room: room.trim(),
      checkIn,
      checkOut,
      guests: Math.max(1, Number(guests) || 2),
      status: finalStatus,
      amount: computedAmount,
      paid: Math.min(Math.max(0, Number(paid) || 0), computedAmount),
      message: message.trim(),
      source,
    });

    res.status(201).json({ message: "Booking saved successfully.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to save booking." });
  }
};

export const updateDailyBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ["pending", "confirmed", "checked-in", "checked-out", "cancelled"];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid booking status." });
    }

    const booking = await DailyBooking.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    res.json({ message: "Booking status updated.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update booking status." });
  }
};

export const markDailyBookingPaid = async (req, res) => {
  try {
    const booking = await DailyBooking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found." });
    }

    booking.paid = booking.amount;
    await booking.save();

    res.json({ message: "Payment marked as paid.", booking });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update payment." });
  }
};

export const cancelDailyBooking = async (req, res) => {
  try {
    const booking = await DailyBooking.findByIdAndUpdate(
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
