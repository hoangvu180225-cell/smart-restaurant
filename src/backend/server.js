const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/sockets/socketGateway');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);
initSocket(server);

server.listen(PORT, () => {
  console.log(`[SmartRestaurant API] HTTP + Socket.io server running on http://localhost:${PORT}`);
});
