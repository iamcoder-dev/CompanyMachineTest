// const express = require("express");
// const router = express.Router();
// const multer = require("multer");
// const { authenticate, authorizeAdmin } = require("../middleware/authMiddleware");
// const {
//   getEvents,
//   getEventById,
//   createEvent,
//   updateEvent,
//   deleteEvent
// } = require("../controllers/eventController");

// // Simple multer config for image upload to local 'uploads/' folder
// const upload = multer({ dest: "uploads/" });

// router.get("/", getEvents);
// router.get("/:id", getEventById);
// router.post("/", authenticate, authorizeAdmin, upload.single("image"), createEvent);
// router.put("/:id", authenticate, authorizeAdmin, upload.single("image"), updateEvent);
// router.delete("/:id", authenticate, authorizeAdmin, deleteEvent);

// // router.post("/", authorizeAdmin, createEvent);
// // router.put("/:id", authorizeAdmin, updateEvent);
// // router.delete("/:id", authorizeAdmin, deleteEvent);

// module.exports = router;



const express = require("express");
const router = express.Router();
const { authenticate, authorizeAdmin } = require("../middleware/authMiddleware");
const upload = require("../utils/fileUpload"); // Import the configured upload middleware

const {
  getEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent
} = require("../controllers/eventController");

router.get("/", getEvents);
router.get("/:id", getEventById);
router.post("/", authenticate, authorizeAdmin, upload.single("image"), createEvent);
router.put("/:id", authenticate, authorizeAdmin, upload.single("image"), updateEvent);
router.delete("/:id", authenticate, authorizeAdmin, deleteEvent);

module.exports = router;