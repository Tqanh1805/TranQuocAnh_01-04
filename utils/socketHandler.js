let io;
const userSockets = new Map(); // Store userId -> socketId

module.exports = {
  init: function (server) {
    io = require("socket.io")(server, {
      cors: {
        origin: "*",
      },
    });

    io.on("connection", (socket) => {
      console.log("New client connected: " + socket.id);

      // Listen for "register" event to associate userId with socketId
      socket.on("register", (userId) => {
        userSockets.set(userId, socket.id);
        console.log(`User registered: ${userId} with socket ${socket.id}`);
      });

      socket.on("disconnect", () => {
        console.log("Client disconnected: " + socket.id);
        // Remove userId from map
        for (const [userId, socketId] of userSockets.entries()) {
          if (socketId === socket.id) {
            userSockets.delete(userId);
            break;
          }
        }
      });
    });

    return io;
  },

  getIO: function () {
    if (!io) {
      throw new Error("Socket.io not initialized!");
    }
    return io;
  },

  sendToUser: function (userId, event, data) {
    const socketId = userSockets.get(userId);
    if (socketId && io) {
      io.to(socketId).emit(event, data);
      return true;
    }
    return false;
  },
};
