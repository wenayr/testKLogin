import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { createRpcServerAuto, UseListen } from "wenay-common2";

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const PORT = process.env.PORT || 3001;

// In-memory state
let counter = 0;
const history: { action: string; value: number; timestamp: number }[] = [];

// Event system for real-time updates
const [sendCounterUpdate, listenCounterUpdate] = UseListen<[{ counter: number; action: string }]>();

// Build RPC Facade
function buildFacade() {
  return {
    // Get current counter value
    getCounter: () => counter,

    // Get history
    getHistory: () => history,

    // Increment counter
    increment: (amount: number = 1) => {
      counter += amount;
      const event = { action: `+${amount}`, value: counter, timestamp: Date.now() };
      history.push(event);

      // Notify all connected clients
      sendCounterUpdate({ counter, action: `+${amount}` });

      return counter;
    },

    // Decrement counter
    decrement: (amount: number = 1) => {
      counter -= amount;
      const event = { action: `-${amount}`, value: counter, timestamp: Date.now() };
      history.push(event);

      // Notify all connected clients
      sendCounterUpdate({ counter, action: `-${amount}` });

      return counter;
    },

    // Reset counter
    reset: () => {
      counter = 0;
      const event = { action: 'reset', value: counter, timestamp: Date.now() };
      history.push(event);

      // Notify all connected clients
      sendCounterUpdate({ counter, action: 'reset' });

      return counter;
    },

    // Stream example: count with callback
    countWithCallback: async (target: number, cb: (current: number) => void) => {
      const start = counter;
      const step = target > start ? 1 : -1;

      for (let i = start; step > 0 ? i <= target : i >= target; i += step) {
        counter = i;
        cb(i);
        await new Promise(resolve => setTimeout(resolve, 100));
      }

      const event = { action: `count to ${target}`, value: counter, timestamp: Date.now() };
      history.push(event);
      sendCounterUpdate({ counter, action: `counted to ${target}` });

      return counter;
    },

    // Events subscription
    events: {
      listenCounterUpdate
    }
  };
}

// Socket.IO connection handler
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // Create unsubscribe trigger for memory cleanup
  const [stop, listenStop] = UseListen<[]>();
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    stop();
  });

  // Initialize RPC channel
  createRpcServerAuto({
    socket,
    socketKey: "counterAPI",
    object: buildFacade(),
    disconnectListen: listenStop,
    debug: process.env.DEV === 'true',
  });
});

httpServer.listen(PORT, () => {
  console.log(`Backend server with RPC is running on http://localhost:${PORT}`);
});

// Export facade type for frontend
export type CounterFacade = ReturnType<typeof buildFacade>;
