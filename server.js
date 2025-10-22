// import express from "express";
// import { createServer } from "http";
// import { Server } from "socket.io";
// import os from "os";

// const app = express();
// const httpServer = createServer(app);

// // Serve static files (like index.html, JS/, V/ folders)
// app.use(express.static("."));

// app.get("/config.json", (req, res) => {
//   const interfaces = os.networkInterfaces();
//   let ip = "localhost";

//   for (const name of Object.keys(interfaces)) {
//     for (const iface of interfaces[name]) {
//       if (iface.family === "IPv4" && !iface.internal) {
//         ip = iface.address;
//       }
//     }
//   }

//   res.json({ serverIP: ip, port: PORT });
// });

// const io = new Server(httpServer, {
//   cors: { origin: "*" }  // allows web page + capacitor app
// });

// // Socket.io connection
// io.on("connection", (socket) => {
//   console.log("Client connected:", socket.id);

//   // Listen for rover actions
//   socket.on("roverAction", (data) => {
//     console.log("Received rover action:", data);
//     // Broadcast to all other clients
//     io.emit("roverUpdate", data);
//   });

//   socket.on("disconnect", () => {
//     console.log("Client disconnected:", socket.id);
//   });
// });

// const PORT = 3000;
// httpServer.listen(PORT, () => console.log(`Server running on port ${PORT}`));


import express from "express";
import http from "http";
import { Server } from "socket.io";

// Create Express app and HTTP server
const app = express();
const server = http.createServer(app);

const io = new Server(server, { cors: { origin: "*" } });

// Serve static files
app.use(express.static("public"));

// Rover state
let roverState = {
  powered: false,
  forkAngle: 0,
  rotationSpeed: 0,
  currentMode: "visible"
};

io.on("connection", socket => {
  console.log("New client connected:", socket.id);

  // Send current state
  socket.emit("roverUpdate", { type: "power", powered: roverState.powered });
  socket.emit("roverUpdate", { type: "steering", forkAngle: roverState.forkAngle });
  socket.emit("roverUpdate", { type: "wheel", rotationSpeed: roverState.rotationSpeed });
  socket.emit("roverUpdate", { type: "mode", currentMode: roverState.currentMode });

  // Listen for actions
  socket.on("roverAction", data => {
    switch(data.type) {
      case "power":
        roverState.powered = data.powered;
        io.emit("roverUpdate", { type: "power", powered: data.powered });
        break;
      case "steering":
        roverState.forkAngle = data.forkAngle;
        io.emit("roverUpdate", { type: "steering", forkAngle: data.forkAngle });
        break;
      case "wheel":
        roverState.rotationSpeed = data.rotationSpeed;
        io.emit("roverUpdate", { type: "wheel", rotationSpeed: data.rotationSpeed });
        break;
      case "mode":
        roverState.currentMode = data.currentMode;
        io.emit("roverUpdate", { type: "mode", currentMode: data.currentMode });
        break;
    }
  });

  socket.on("disconnect", () => console.log("Client disconnected:", socket.id));
});

server.listen(3000, "0.0.0.0", () => console.log("Server running on http://0.0.0.0:3000"));
