const express = require("express");
const path = require("path");
const http = require("http");
const socketIO = require("socket.io");
const mysql = require("mysql2");
const os = require("os"); // ✅ For getting local IP

// ✅ Function to get your PC's local IP automatically
function getLocalIP() {
  const interfaces = os.networkInterfaces();
  for (let iface in interfaces) {
    for (let config of interfaces[iface]) {
      if (config.family === "IPv4" && !config.internal) {
        return config.address;
      }
    }
  }
  return "localhost";
}

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    credentials: true
  }
});

// Middleware
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());

// ✅ MySQL connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "Harsath@2005",
  database: "students"
});

db.connect(err => {
  if (err) {
    console.error("MySQL connection error:", err);
    return;
  }
  console.log("✅ Connected to MySQL database");
});

// ✅ Student login API
app.post("/check-student", (req, res) => {
  const { student_id } = req.body;
  const query = "SELECT * FROM `student data` WHERE StudentID = ?";

  db.query(query, [student_id], (err, result) => {
    if (err) {
      console.error("MySQL query error:", err);
      return res.status(500).json({ valid: false });
    }
    if (result.length > 0) {
      res.json({ valid: true, name: result[0].name });
    } else {
      res.json({ valid: false });
    }
  });
});

// ✅ Socket.IO logic
let users = {};
let onlineUsers = 0;

io.on("connection", (socket) => {
  console.log("✅ User connected:", socket.id);

  onlineUsers++;
  io.emit("update-user-count", onlineUsers);

  socket.on("new-user", ({ student_id, name }) => {
    users[socket.id] = { student_id, name };
    io.emit("user-joined", name);
  });

  socket.on("send-message", (message) => {
    const user = users[socket.id];
    if (user) {
      io.emit("chat-message", { username: user.name, message });
    }
  });

  socket.on("disconnect", () => {
    const user = users[socket.id];
    if (user) {
      io.emit("user-left", user.name);
      delete users[socket.id];
    }
    onlineUsers--;
    io.emit("update-user-count", onlineUsers);
  });
});

// ✅ Start server
const PORT = 5003;
const localIP = getLocalIP();

server.listen(PORT, "0.0.0.0", () => {
  console.log(`🚀 Server running on your PC: http://localhost:${PORT}`);
  console.log(`📱 Open on Mobile (same WiFi): http://10.39.80.140:${PORT}`);
});
