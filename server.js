const express = require('express');
const http = require('http');
const { WebSocketServer } = require('ws');

const app = express();
const server = http.createServer(app);

// Create WebSocket server
const wss = new WebSocketServer({ server });

app.get('/', (req, res) => {
  res.send('WebSocket Test Server - Visit /chat for chat or /ping for ping test');
});

app.get('/chat', (req, res) => {
  res.sendFile(__dirname + '/chat.html');
});

app.get('/ping', (req, res) => {
  res.sendFile(__dirname + '/ping.html');
});

// WebSocket connection handler
wss.on('connection', (ws) => {
  console.log('New WebSocket connection');
  
  ws.on('message', (data) => {
    const message = data.toString();
    console.log('Received:', message);
    
    try {
      const parsed = JSON.parse(message);
      
      // Handle different message types
      switch(parsed.type) {
        case 'ping':
          // Ping-pong test
          ws.send(JSON.stringify({ type: 'pong', timestamp: Date.now() }));
          break;
          
        case 'chat':
          // Broadcast chat message to all clients
          wss.clients.forEach((client) => {
            if (client.readyState === 1) { // WebSocket.OPEN
              client.send(JSON.stringify({ 
                type: 'chat', 
                message: parsed.message,
                timestamp: Date.now()
              }));
            }
          });
          break;
          
        default:
          console.log('Unknown message type:', parsed.type);
      }
    } catch (e) {
      // Handle plain text messages (fallback)
      if (message === 'ping') {
        ws.send('pong');
      }
    }
  });
  
  ws.on('close', () => {
    console.log('WebSocket connection closed');
  });
  
  // Send welcome message
  ws.send(JSON.stringify({ type: 'welcome', message: 'Connected to WebSocket server' }));
});

server.listen(3006, () => {
  console.log('Server running on http://localhost:3006');
  console.log('Chat: http://localhost:3006/chat');
  console.log('Ping test: http://localhost:3006/ping');
});
