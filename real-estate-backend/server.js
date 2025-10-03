// server.js - Entry point with Socket.IO support
const dotenv = require("dotenv");
const http = require("http");

// Load environment variables first
dotenv.config();

const app = require("./src/app");
const connectDatabase = require("./src/config/database");
const { initializeSocket, setIO } = require("./src/config/socket");

const PORT = process.env.PORT || 5000;

// Create HTTP server instead of app.listen
const server = http.createServer(app);

// Initialize Socket.IO
const io = initializeSocket(server);
setIO(io);
console.log("✅ Socket.IO initialized");

// Connect to database
connectDatabase();

// Start server
server.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
  console.log("💬 Socket.IO ready for real-time chat");
});

// ========================
// Error + Shutdown Handlers
// ========================

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.log("Unhandled Promise Rejection! 💥 Shutting down...");
  console.log(err.name, err.message);
  server.close(() => process.exit(1));
});

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.log("Uncaught Exception! 💥 Shutting down...");
  console.log(err.name, err.message);
  process.exit(1);
});

// Graceful shutdown on SIGINT (Ctrl+C)
process.on("SIGINT", () => {
  console.log("\n🛑 Received SIGINT. Graceful shutdown...");

  // Close Socket.IO connections
  io.close(() => {
    console.log("💬 Socket.IO closed");
  });

  server.close(() => {
    console.log("💻 Server closed");
    process.exit(0);
  });
});




























// // server.js - Entry point for the application
// console.log("🔄 Server is starting...");

// const express = require("express");
// const dotenv = require("dotenv");
// const connectDatabase = require("./src/config/database");

// // Load environment variables first
// dotenv.config();

// // Import main app (all routes, middleware, etc.)
// const app = require("./src/app");

// const PORT = process.env.PORT || 5000;

// // Connect to database
// connectDatabase();

// // Start server
// const server = app.listen(PORT, () => {
//   console.log(`🚀 Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
//   console.log(`📡 API Base URL: http://localhost:${PORT}/api`);
// });

// // Handle unhandled promise rejections
// process.on("unhandledRejection", (err) => {
//   console.log("Unhandled Promise Rejection! 💥 Shutting down...");
//   console.log(err.name, err.message);
//   server.close(() => process.exit(1));
// });

// // Handle uncaught exceptions
// process.on("uncaughtException", (err) => {
//   console.log("Uncaught Exception! 💥 Shutting down...");
//   console.log(err.name, err.message);
//   process.exit(1);
// });

// // Graceful shutdown on SIGINT (Ctrl+C)
// process.on("SIGINT", () => {
//   console.log("\n🛑 Received SIGINT. Graceful shutdown...");
//   server.close(() => {
//     console.log("💻 Process terminated");
//     process.exit(0);
//   });
// });
