import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";

let stompClient = null;

export const connectSocket = (onMessage) => {
  const socket = new SockJS("http://localhost:8081/ws");

  stompClient = new Client({
    webSocketFactory: () => socket,
    reconnectDelay: 3000,
    debug: (str) => console.log("STOMP:", str),

    onConnect: () => {
      console.log("✅ WebSocket Connected");

      stompClient.subscribe("/topic/messages", (msg) => {
        const payload = JSON.parse(msg.body);
        onMessage(payload);
      });
    },

    onStompError: (frame) => {
      console.error("❌ STOMP Error:", frame);
    },
  });

  stompClient.activate();
};

export const sendSocketMessage = (data) => {
  if (!stompClient || !stompClient.connected) return;

  stompClient.publish({
    destination: "/app/chat.send",
    body: JSON.stringify(data),
  });
};

export const disconnectSocket = () => {
  if (stompClient) stompClient.deactivate();
};