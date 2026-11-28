import Enquiry from "../models/Enquiry.js";

export const getEnquiries = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== "All Status") {
      filter.status = req.query.status;
    }

    const enquiries = await Enquiry.find(filter)
      .sort({ createdAt: -1 })
      .lean();
    res.json({ enquiries });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to fetch enquiries." });
  }
};

export const createEnquiry = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      message = "",
      package: pkg = "Contact Enquiry",
      destination = "ShreeKhetra Guest House",
      travelStart = "",
      travelEnd = "",
      travelers = 1,
      status = "New",
      date,
      time,
      source = "Contact Page",
    } = req.body;

    if (!name?.trim() || !email?.trim() || !phone?.trim()) {
      return res.status(400).json({ message: "Name, email, and phone are required." });
    }

    const enquiry = await Enquiry.create({
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      message: message.trim(),
      package: pkg.trim() || "Contact Enquiry",
      destination: destination.trim() || "ShreeKhetra Guest House",
      travelStart,
      travelEnd,
      travelers: Math.max(1, Number(travelers) || 1),
      status: ["New", "In Progress", "Replied"].includes(status) ? status : "New",
      date: date || new Date().toISOString().slice(0, 10),
      time:
        time ||
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      source,
    });

    res.status(201).json({ message: "Enquiry submitted successfully!", enquiry });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to submit enquiry." });
  }
};

export const updateEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findById(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    const fields = [
      "name",
      "email",
      "phone",
      "message",
      "package",
      "destination",
      "travelStart",
      "travelEnd",
      "travelers",
      "status",
      "date",
      "time",
    ];

    fields.forEach((f) => {
      if (req.body[f] !== undefined) {
        enquiry[f] =
          f === "travelers"
            ? Math.max(1, Number(req.body[f]) || 1)
            : typeof req.body[f] === "string"
              ? req.body[f].trim()
              : req.body[f];
      }
    });

    await enquiry.save();
    res.json({ message: "Enquiry updated successfully.", enquiry });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update enquiry." });
  }
};

export const deleteEnquiry = async (req, res) => {
  try {
    const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
    if (!enquiry) {
      return res.status(404).json({ message: "Enquiry not found." });
    }

    res.json({ message: "Enquiry deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete enquiry." });
  }
};
