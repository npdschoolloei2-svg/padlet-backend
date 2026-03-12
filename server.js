const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

let notes = []; // จำลองฐานข้อมูลเก็บโน้ตชั่วคราว

io.on('connection', (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // ส่งโน้ตเก่าไปให้คนที่เพิ่งเข้ามา
  socket.emit('load_notes', notes);

  // รับโน้ตใหม่จากผู้ใช้
  socket.on('add_note', (data) => {
    const newNote = {
      id: Date.now(),
      text: data.text,
      color: data.color || '#ffeb3b',
      x: Math.random() * 500,
      y: Math.random() * 500
    };
    notes.push(newNote);
    
    // กระจายให้ทุกคนเห็น
    io.emit('receive_note', newNote);
  });

  socket.on('disconnect', () => {
    console.log('User Disconnected', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});