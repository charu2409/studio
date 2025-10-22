// server.js

import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import path from "path";
import { fileURLToPath } from "url";

// Setup for ES modules (__dirname equivalent)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Create Express app and HTTP server
const app = express();
const server = createServer(app);

// Create Socket.IO server with CORS enabled
const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for now; restrict in production if needed
    methods: ["GET", "POST"]
  }
});

// Serve static files (e.g., your HTML, CSS, JS)
app.use(express.static(path.join(__dirname, "public")));

// Basic route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// --- Rover State ---
let roverState = {
  powered: false,
  forkAngle: 0,
  rotationSpeed: 0,
  currentMode: "visible"
};

// --- Socket.IO Handlers ---
io.on("connection", socket => {
  console.log("✅ New client connected:", socket.id);

  // Send current state to new client
  socket.emit("roverUpdate", { type: "power", powered: roverState.powered });
  socket.emit("roverUpdate", { type: "steering", forkAngle: roverState.forkAngle });
  socket.emit("roverUpdate", { type: "wheel", rotationSpeed: roverState.rotationSpeed });
  socket.emit("roverUpdate", { type: "mode", currentMode: roverState.currentMode });

  // Handle rover actions from clients
  socket.on("roverAction", data => {
    switch (data.type) {
      case "power":
        roverState.powered = data.powered;
        break;
      case "steering":
        roverState.forkAngle = data.forkAngle;
        break;
      case "wheel":
        roverState.rotationSpeed = data.rotationSpeed;
        break;
      case "mode":
        roverState.currentMode = data.currentMode;
        break;
    }

    // Broadcast update to all clients (including sender)
    io.emit("roverUpdate", data);
  });

  socket.on("disconnect", () => console.log("❌ Client disconnected:", socket.id));
});

// --- Server start ---
const PORT = process.env.PORT || 3000;
server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
