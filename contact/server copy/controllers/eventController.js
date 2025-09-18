// const Joi = require("joi");
// const Event = require("../models/Event");

// const eventSchema = Joi.object({
//   title: Joi.string().required(),
//   description: Joi.string().allow(""),
//   date: Joi.date().iso().required(),
//   location: Joi.string().allow(""),
// });

// exports.getEvents = async (req, res, next) => {
//   try {
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 10;
//     const skip = (page - 1) * limit;
//     const searchQuery = req.query.q ? { title: { $regex: req.query.q, $options: "i" } } : {};

//     const total = await Event.countDocuments(searchQuery);
//     const events = await Event.find(searchQuery).sort({ date: 1 }).skip(skip).limit(limit);

//     res.json({ total, page, limit, events });
//   } catch (err) {
//     next(err);
//   }
// };

// exports.getEventById = async (req, res, next) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (!event) return res.status(404).json({ message: "Event not found" });
//     res.json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// exports.createEvent = async (req, res, next) => {
//   try {
//     const { error } = eventSchema.validate(req.body);
//     if (error) return res.status(400).json({ message: error.details[0].message });

//     const newEvent = {
//       ...req.body,
//       createdBy: req.user._id,
//     };

//     if (req.file) {
//       newEvent.image = req.file.path; // Or use Cloudinary URL here if integrated
//     }

//     const event = await Event.create(newEvent);
//     res.status(201).json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// exports.updateEvent = async (req, res, next) => {
//   try {
//     const { error } = eventSchema.validate(req.body);
//     if (error) return res.status(400).json({ message: error.details[0].message });

//     const update = { ...req.body };
//     if (req.file) {
//       update.image = req.file.path;
//     }

//     const event = await Event.findByIdAndUpdate(req.params.id, update, { new: true });
//     if (!event) return res.status(404).json({ message: "Event not found" });

//     res.json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// exports.deleteEvent = async (req, res, next) => {
//   try {
//     const event = await Event.findByIdAndDelete(req.params.id);
//     if (!event) return res.status(404).json({ message: "Event not found" });
//     res.json({ message: "Event deleted" });
//   } catch (err) {
//     next(err);
//   }
// };


const Joi = require("joi");
const Event = require("../models/Event");

const eventSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  date: Joi.date().iso().required(),
  location: Joi.string().allow(""),
});

// GET all events with search + pagination
exports.getEvents = async (req, res, next) => {
  try {
    let { page = 1, limit = 10, q = "" } = req.query;

    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;

    // Search by title OR description
    const searchQuery = q
      ? {
          $or: [
            { title: { $regex: q, $options: "i" } },
            { description: { $regex: q, $options: "i" } }
          ]
        }
      : {};

    const total = await Event.countDocuments(searchQuery);

    const events = await Event.find(searchQuery)
      .sort({ date: -1 }) // newest first
      .skip(skip)
      .limit(limit);

    res.json({
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      events
    });
  } catch (err) {
    next(err);
  }
};

// GET single event by ID
exports.getEventById = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  } catch (err) {
    next(err);
  }
};

// CREATE event (Admin only)
exports.createEvent = async (req, res, next) => {
  try {
    const { error } = eventSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const newEvent = {
      ...req.body,
      createdBy: req.user._id
    };

    if (req.file) {
      newEvent.image = req.file.path; // replace with Cloudinary URL if needed
    }

    const event = await Event.create(newEvent);
    res.status(201).json(event);
  } catch (err) {
    next(err);
  }
};

// UPDATE event (Admin only)
exports.updateEvent = async (req, res, next) => {
  try {
    const { error } = eventSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const update = { ...req.body };
    if (req.file) {
      update.image = req.file.path;
    }

    const event = await Event.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!event) return res.status(404).json({ message: "Event not found" });

    res.json(event);
  } catch (err) {
    next(err);
  }
};

// DELETE event (Admin only)
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findByIdAndDelete(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    next(err);
  }
};
