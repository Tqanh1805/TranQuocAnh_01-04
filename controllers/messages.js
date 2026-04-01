// Mock database
let messagesDB = [];

module.exports = {
  // GET /messages/:userId
  getMessagesWithUser: async function (req, res) {
    try {
      const currentUserId = req.user._id.toString();
      const targetUserId = req.params.userId;

      const messages = messagesDB
        .filter(m => 
          (m.from.toString() === currentUserId && m.to.toString() === targetUserId) ||
          (m.from.toString() === targetUserId && m.to.toString() === currentUserId)
        )
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));

      res.status(200).json(messages);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // POST /messages/:userId
  sendMessage: async function (req, res) {
    try {
      const currentUserId = req.user._id;
      const targetUserId = req.params.userId;

      let messageContent = {
        type: "text",
        text: req.body.text,
      };

      if (req.file) {
        messageContent.type = "file";
        messageContent.text = req.file.path.replace(/\\/g, "/");
      }

      if (!messageContent.text) {
        return res.status(400).json({ message: "Message content is required" });
      }

      const newMessage = {
        _id: Date.now().toString(),
        from: currentUserId,
        to: targetUserId,
        messageContent: messageContent,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      messagesDB.push(newMessage);

      // --- SOCKET.IO EMIT ---
      try {
        const socketHandler = require("../utils/socketHandler");
        socketHandler.sendToUser(targetUserId, "receiveMessage", newMessage);
      } catch (err) {
        console.log("Socket emit failed: ", err.message);
      }
      // ----------------------

      res.status(201).json(newMessage);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },

  // GET /messages
  getLastMessages: async function (req, res) {
    try {
      const currentUserId = req.user._id.toString();

      // Filter messages involving current user
      const relevantMessages = messagesDB.filter(
        m => m.from.toString() === currentUserId || m.to.toString() === currentUserId
      );

      // Group by the OTHER user and find latest
      const groups = {};
      relevantMessages.forEach(m => {
        const otherUser = m.from.toString() === currentUserId ? m.to.toString() : m.from.toString();
        if (!groups[otherUser] || new Date(m.createdAt) > new Date(groups[otherUser].createdAt)) {
          groups[otherUser] = m;
        }
      });

      const result = Object.values(groups).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      res.status(200).json(result);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  },
};
