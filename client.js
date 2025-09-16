// Simple Node.js WebSocket client for testing
// Run: npm install ws && node client.js

const WebSocket = require('ws');

const ws = new WebSocket('ws://localhost:3006');

ws.on('open', function open() {
  console.log('Connected to WebSocket server');
  
  // Send a ping every 2 seconds
  setInterval(() => {
    const pingTime = Date.now();
    ws.send(JSON.stringify({ type: 'ping', timestamp: pingTime }));
    console.log('PING sent at', pingTime);
  }, 2000);
});

ws.on('message', function message(data) {
  try {
    const parsed = JSON.parse(data);
    if (parsed.type === 'pong') {
      const rtt = Date.now() - parsed.timestamp;
      console.log('PONG received, RTT:', rtt + 'ms');
    } else {
      console.log('Received:', parsed);
    }
  } catch (e) {
    console.log('Raw message:', data.toString());
  }
});

ws.on('close', function close() {
  console.log('Disconnected from WebSocket server');
});

ws.on('error', function error(err) {
  console.error('WebSocket error:', err);
});
