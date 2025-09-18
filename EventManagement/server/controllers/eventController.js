
// const cloudinary = require("cloudinary").v2;
// const Joi = require("joi");
// const Event = require("../models/Event");

// // Cloudinary configuration
// cloudinary.config({
//   cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
//   api_key: process.env.CLOUDINARY_API_KEY,
//   api_secret: process.env.CLOUDINARY_API_SECRET,
// });

// // Joi validation schema
// const eventSchema = Joi.object({
//   title: Joi.string().required(),
//   description: Joi.string().allow(""),
//   date: Joi.date().iso().required(),
//   location: Joi.string().allow(""),
// });

// // GET all events with search + pagination
// exports.getEvents = async (req, res, next) => {
//   try {
//     let { page = 1, limit = 10, q = "" } = req.query;

//     page = parseInt(page);
//     limit = parseInt(limit);
//     const skip = (page - 1) * limit;

//     // Search by title OR description
//     const searchQuery = q
//       ? {
//           $or: [
//             { title: { $regex: q, $options: "i" } },
//             { description: { $regex: q, $options: "i" } }
//           ]
//         }
//       : {};

//     const total = await Event.countDocuments(searchQuery);

//     const events = await Event.find(searchQuery)
//       .sort({ date: -1 }) // newest first
//       .skip(skip)
//       .limit(limit);

//     res.json({
//       total,
//       page,
//       limit,
//       totalPages: Math.ceil(total / limit),
//       events
//     });
//   } catch (err) {
//     next(err);
//   }
// };

// // GET single event by ID
// exports.getEventById = async (req, res, next) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (!event) return res.status(404).json({ message: "Event not found" });
//     res.json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// // CREATE event (Admin only)
// // exports.createEvent = async (req, res, next) => {
// //   try {
// //     const { error } = eventSchema.validate(req.body);
// //     if (error) return res.status(400).json({ message: error.details[0].message });

// //     let imageUrl = null;
// //     if (req.file) {
// //       const result = await cloudinary.uploader.upload(req.file.path, {
// //         folder: "events",
// //       });
// //       imageUrl = result.secure_url;
// //     }

// //     const event = await Event.create({
// //       ...req.body,
// //       image: imageUrl,
// //       createdBy: req.user._id,
// //     });

// //     res.status(201).json(event);
// //   } catch (err) {
// //     next(err);
// //   }
// // };

// exports.createEvent = async (req, res, next) => {
//   try {
//     const { error } = eventSchema.validate(req.body);
//     if (error) return res.status(400).json({ message: error.details[0].message });

//     let imageUrl = null;
//     if (req.file) {
//       console.log("Received file:", req.file); // Debug log
//       // Process the file (upload to Cloudinary or save locally)
//       const result = await cloudinary.uploader.upload(req.file.path, {
//         folder: "events",
//       });
//       imageUrl = result.secure_url;
//     }

//     const event = await Event.create({
//       ...req.body,
//       image: imageUrl,
//       createdBy: req.user._id,
//     });

//     res.status(201).json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// // UPDATE event (Admin only)
// exports.updateEvent = async (req, res, next) => {
//   try {
//     const { error } = eventSchema.validate(req.body);
//     if (error) return res.status(400).json({ message: error.details[0].message });

//     const updateData = { ...req.body };
    
//     if (req.file) {
//       // Upload new image to Cloudinary
//       const result = await cloudinary.uploader.upload(req.file.path, {
//         folder: "events",
//       });
//       updateData.image = result.secure_url;
      
//       // Optional: Delete old image from Cloudinary if it exists
//       const oldEvent = await Event.findById(req.params.id);
//       if (oldEvent.image) {
//         const publicId = oldEvent.image.split('/').pop().split('.')[0];
//         await cloudinary.uploader.destroy(`events/${publicId}`);
//       }
//     }

//     const event = await Event.findByIdAndUpdate(req.params.id, updateData, { 
//       new: true 
//     });
    
//     if (!event) return res.status(404).json({ message: "Event not found" });

//     res.json(event);
//   } catch (err) {
//     next(err);
//   }
// };

// // DELETE event (Admin only)
// exports.deleteEvent = async (req, res, next) => {
//   try {
//     const event = await Event.findById(req.params.id);
//     if (!event) return res.status(404).json({ message: "Event not found" });

//     // Delete image from Cloudinary if it exists
//     if (event.image) {
//       const publicId = event.image.split('/').pop().split('.')[0];
//       await cloudinary.uploader.destroy(`events/${publicId}`);
//     }

//     await Event.findByIdAndDelete(req.params.id);
//     res.json({ message: "Event deleted successfully" });
//   } catch (err) {
//     next(err);
//   }
// };





const cloudinary = require('cloudinary').v2;
const Joi = require('joi');
const Event = require('../models/Event');
const fs = require('fs');

// Configure Cloudinary with longer timeout
cloudinary.config({ 
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
  timeout: 60000 // 60 seconds timeout
});

// Joi validation schema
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

    let imageUrl = null;
    if (req.file) {
      console.log("Uploading file to Cloudinary...");
      console.log("Received file:", req.file); // Debug log
      
      // Upload with error handling and progress
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "events",
        resource_type: "auto",
        chunk_size: 6000000 // 6MB chunks
      }).catch(err => {
        console.error("Cloudinary upload error:", err);
        throw new Error("Image upload failed");
      });

      imageUrl = result.secure_url;
      console.log("Upload successful:", imageUrl);
      
      // Cleanup uploaded file
      fs.unlinkSync(req.file.path);
    }

    const event = await Event.create({
      ...req.body,
      image: imageUrl,
      createdBy: req.user._id
    });

    res.status(201).json(event);
  } catch (err) {
    console.error("Event creation error:", err);
    next(err);
  }
};

// UPDATE event (Admin only)
exports.updateEvent = async (req, res, next) => {
  try {
    const { error } = eventSchema.validate(req.body);
    if (error) return res.status(400).json({ message: error.details[0].message });

    const updateData = { ...req.body };
    
    if (req.file) {
      console.log("Uploading updated file to Cloudinary...");
      
      // Upload new image to Cloudinary with enhanced settings
      const result = await cloudinary.uploader.upload(req.file.path, {
        folder: "events",
        resource_type: "auto",
        chunk_size: 6000000,
        timeout: 60000
      }).catch(err => {
        console.error("Cloudinary upload error:", err);
        throw new Error("Image upload failed");
      });
      
      updateData.image = result.secure_url;
      
      // Cleanup uploaded file
      fs.unlinkSync(req.file.path);
      
      // Optional: Delete old image from Cloudinary if it exists
      const oldEvent = await Event.findById(req.params.id);
      if (oldEvent && oldEvent.image) {
        const publicId = oldEvent.image.split('/').pop().split('.')[0];
        await cloudinary.uploader.destroy(`events/${publicId}`)
          .catch(err => console.warn("Failed to delete old image:", err));
      }
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updateData, { 
      new: true 
    });
    
    if (!event) return res.status(404).json({ message: "Event not found" });

    res.json(event);
  } catch (err) {
    console.error("Event update error:", err);
    next(err);
  }
};

// DELETE event (Admin only)
exports.deleteEvent = async (req, res, next) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) return res.status(404).json({ message: "Event not found" });

    // Delete image from Cloudinary if it exists
    if (event.image) {
      const publicId = event.image.split('/').pop().split('.')[0];
      await cloudinary.uploader.destroy(`events/${publicId}`)
        .catch(err => console.warn("Failed to delete image:", err));
    }

    await Event.findByIdAndDelete(req.params.id);
    res.json({ message: "Event deleted successfully" });
  } catch (err) {
    console.error("Event deletion error:", err);
    next(err);
  }
};