import { io } from "socket.io-client";
import { createRpcClientHub } from "wenay-common2";
import type { CounterFacade } from "../../backend/src/index";

export const Api = createRpcClientHub(
  // Socket factory
  (token) => io("http://localhost:3001", {
    transports: ["websocket"],
    query: token ? { token } : {}
  }),

  // Channel registration
  (rcp) => ({
    counterAPI: rcp<CounterFacade>(),
  })
);
