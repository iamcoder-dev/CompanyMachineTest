// require('dotenv').config();
// const express = require("express");
// const cors = require("cors");
// const fileUpload = require("express-fileupload");
// const { 
//   streamChatAI,
//   callChatAI,
//   callImageAI,
//   callVideoAI,
//   callVoiceAI,
//   analyzeDocument,
//   callCodeAI,
//   searchAPI
// } = require("./controllers/aiController");

// const app = express();

// // Enhanced CORS and middleware
// app.use(cors({
//   origin: process.env.FRONTEND_URL || "http://localhost:5173",
//   methods: ["GET", "POST", "OPTIONS"],
//   allowedHeaders: ["Content-Type", "Authorization"],
//   credentials: true
// }));

// app.use(express.json());
// app.use(fileUpload({
//   limits: { fileSize: 25 * 1024 * 1024 },
//   abortOnLimit: true,
//   useTempFiles: true,
//   tempFileDir: '/tmp/'
// }));

// // Streaming endpoint for chat
// app.post("/api/ai/stream", async (req, res) => {
//   try {
//     const { input } = req.body;
    
//     if (!input) {
//       return res.status(400).json({ error: "Input is required" });
//     }

//     res.setHeader('Content-Type', 'text/event-stream');
//     res.setHeader('Cache-Control', 'no-cache');
//     res.setHeader('Connection', 'keep-alive');
//     res.flushHeaders();

//     const stream = streamChatAI(input);
//     for await (const chunk of stream) {
//       res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
//     }

//     res.write('data: [DONE]\n\n');
//     res.end();
//   } catch (error) {
//     console.error("Streaming Error:", error);
//     res.status(500).json({ 
//       error: error.message || "Streaming error",
//       service: error.service || "unknown"
//     });
//   }
// });

// // Regular AI endpoint
// app.post("/api/ai", async (req, res) => {
//   try {
//     const { type, input, voice } = req.body;
//     const file = req.files?.file;

//     if (!type) return res.status(400).json({ error: "Type is required" });
//     if (!input && type !== "document") return res.status(400).json({ error: "Input is required" });
//     if (type === "document" && !file) return res.status(400).json({ error: "File is required" });

//     let result;
//     switch (type) {
//       case "chat":
//         result = await callChatAI(input);
//         return res.json({ type: "text", data: result });
//       case "image":
//         result = await callImageAI(input);
//         return res.json({ type: "image", data: result });
//       case "video":
//         result = await callVideoAI(input);
//         return res.json({ type: "video", data: result });
//       case "voice":
//         result = await callVoiceAI(input, voice || "alloy");
//         return res.json({ type: "audio", data: result.toString('base64') });
//       case "code":
//         result = await callCodeAI(input);
//         return res.json({ type: "code", data: result });
//       case "document":
//         result = await analyzeDocument(file.data);
//         return res.json({ type: "text", data: result });
//       case "search":
//         result = await searchAPI(input);
//         return res.json({ type: "search", data: result });
//       default:
//         return res.status(400).json({ error: "Invalid AI type" });
//     }
//   } catch (error) {
//     console.error("API Error:", error);
//     return res.status(500).json({ 
//       error: error.message || "Internal server error",
//       service: error.service || "unknown",
//       details: process.env.NODE_ENV === "development" ? error.stack : undefined
//     });
//   }
// });

// // Health check endpoint
// app.get("/api/health", (req, res) => {
//   res.json({ status: "healthy", services: ["openai", "elevenlabs", "bing", "runway"] });
// });

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
//   console.log(`CORS configured for: ${process.env.FRONTEND_URL || "http://localhost:5173"}`);
// });



require('dotenv').config();
const express = require("express");
const cors = require("cors");
const fileUpload = require("express-fileupload");
const { 
  streamChatAI,
  callChatAI,
  callImageAI,
  callVideoAI,
  callVoiceAI,
  analyzeDocument,
  callCodeAI,
  searchAPI
} = require("./controllers/aiController");

const app = express();

// Enhanced CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:5173",
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"],
  credentials: true
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(fileUpload({
  limits: { fileSize: 25 * 1024 * 1024 },
  abortOnLimit: true,
  useTempFiles: true,
  tempFileDir: '/tmp/'
}));

// Streaming endpoint
app.get("/api/ai/stream", async (req, res) => {
  try {
    const { input } = req.query;
    
    if (!input) {
      return res.status(400).json({ error: "Input is required" });
    }

    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const stream = await streamChatAI(input);
    
    for await (const chunk of stream) {
      res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
    }

    res.write('data: [DONE]\n\n');
    res.end();
  } catch (error) {
    console.error("Streaming Error:", error);
    if (!res.headersSent) {
      res.status(500).json({ 
        error: error.message || "Streaming error",
        service: error.service || "unknown"
      });
    }
  }
});

// Regular AI endpoint
app.post("/api/ai", async (req, res) => {
  try {
    const { type, input, voice } = req.body;
    const file = req.files?.file;

    if (!type) return res.status(400).json({ error: "Type is required" });
    if (!input && type !== "document") return res.status(400).json({ error: "Input is required" });
    if (type === "document" && !file) return res.status(400).json({ error: "File is required" });

    let result;
    switch (type) {
      case "chat":
        result = await callChatAI(input);
        return res.json({ type: "text", data: result });
      case "image":
        result = await callImageAI(input);
        return res.json({ type: "image", data: result });
      case "video":
        result = await callVideoAI(input);
        return res.json({ type: "video", data: result });
      case "voice":
        result = await callVoiceAI(input, voice || "alloy");
        return res.json({ type: "audio", data: result.toString('base64') });
      case "code":
        result = await callCodeAI(input);
        return res.json({ type: "code", data: result });
      case "document":
        result = await analyzeDocument(file.data);
        return res.json({ type: "text", data: result });
      case "search":
        result = await searchAPI(input);
        return res.json({ type: "search", data: result });
      default:
        return res.status(400).json({ error: "Invalid AI type" });
    }
  } catch (error) {
    console.error("API Error:", error);
    res.status(500).json({ 
      error: error.message || "Internal server error",
      service: error.service || "unknown"
    });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});