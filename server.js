// Minimal WS relay server
// Run: npm init -y && npm i ws express && node server.js
const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

app.use(express.static('./public')); // serve index.html

// Simple room map: roomId -> Set(ws)
const rooms = new Map();
// Store drawing history for each room
const roomHistory = new Map();

function joinRoom(roomId, ws) {
  if (!rooms.has(roomId)) rooms.set(roomId, new Set());
  rooms.get(roomId).add(ws);
  ws._roomId = roomId;
}

function leaveRoom(ws) {
  const roomId = ws._roomId;
  if (!roomId) return;
  const set = rooms.get(roomId);
  if (!set) return;
  set.delete(ws);
  if (set.size === 0) rooms.delete(roomId);
}

wss.on('connection', (ws, req) => {
  // Parse room from query ?room=xxx
  const url = new URL(req.url, `http://${req.headers.host}`);
  const roomId = url.searchParams.get('room') || 'default';
  joinRoom(roomId, ws);
  
  console.log(`Client connected to room: ${roomId}`);

  ws.on('message', (data) => {
    const currentRoomId = ws._roomId;
    const set = rooms.get(currentRoomId);
    if (!set) return;
    
    try {
      const msg = JSON.parse(data);
      
      if (msg.t === 'requestCanvas') {
        // Send stored history to the requesting client
        console.log(`Client requesting canvas state in room ${currentRoomId}`);
        const history = roomHistory.get(currentRoomId) || [];
        ws.send(JSON.stringify({ t: 'canvasHistory', data: history }));
      } else if (msg.t === 'canvasHistory') {
        // Store the history from a client
        roomHistory.set(currentRoomId, msg.data);
        console.log(`Stored ${msg.data.length} drawing commands for room ${currentRoomId}`);
      } else {
        // Store drawing commands in room history
        if (msg.t === 'seg' || msg.t === 'clear') {
          if (!roomHistory.has(currentRoomId)) {
            roomHistory.set(currentRoomId, []);
          }
          roomHistory.get(currentRoomId).push(msg);
        }
        
        // Broadcast other messages to others in the same room
        console.log(`Broadcasting message in room ${currentRoomId} to ${set.size - 1} other clients`);
        for (const client of set) {
          if (client !== ws && client.readyState === 1) {
            client.send(data); // data already JSON string
          }
        }
      }
    } catch (error) {
      console.error('Error parsing message:', error);
      // Fallback to broadcasting raw data
      for (const client of set) {
        if (client !== ws && client.readyState === 1) {
          client.send(data);
        }
      }
    }
  });

  ws.on('close', () => {
    console.log(`Client disconnected from room: ${ws._roomId}`);
    leaveRoom(ws);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`Listening on http://0.0.0.0:${PORT}`);
  console.log(`Local: http://localhost:${PORT}`);
  console.log(`Network: http://[your-ip]:${PORT}`);
});
