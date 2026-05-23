require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require("http");
const { Server } = require("socket.io");

const authRoutes = require('./routes/authRoutes');
const logRoutes = require('./routes/logRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

/*
  Proper CORS Configuration
*/
app.use(cors({
  origin: 'http://localhost:3000',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.options('*', cors());

app.use(express.json());

// Health Check
app.get('/', (req, res) => {
  res.json({
    status: "Blockchain Logging Framework Running",
    version: "1.0.0"
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/logs', logRoutes);

// Error Handler
app.use(errorHandler);

/* ===========================
   SOCKET.IO SERVER
=========================== */

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

/* make socket available in controllers */
app.set("io", io);

io.on("connection", (socket) => {
  console.log("⚡ Dashboard connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("❌ Client disconnected");
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});