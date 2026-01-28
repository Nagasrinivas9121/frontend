import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios";

const API_BASE = "http://localhost:8081";

export default function TicketDetails() {
  const { id } = useParams(); // ✅ route must be /app/tickets/:id
  const ticketId = Number(id);

  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  const chatRef = useRef(null);

  const token = localStorage.getItem("token"); // ✅ your JWT token

  const axiosAuth = axios.create({
    baseURL: API_BASE,
    headers: {
      Authorization: token ? `Bearer ${token}` : "",
      "Content-Type": "application/json",
    },
  });

  const scrollToBottom = () => {
    setTimeout(() => {
      if (chatRef.current) {
        chatRef.current.scrollTop = chatRef.current.scrollHeight;
      }
    }, 50);
  };

  const loadMessages = async () => {
    if (!ticketId || isNaN(ticketId)) return;

    try {
      const res = await axiosAuth.get(`/api/tickets/${ticketId}/messages`);
      setMessages(res.data || []);
      setError("");
      scrollToBottom();
    } catch (e) {
      setError("Ticket not found or you have no access.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [ticketId]);

  // ✅ Polling realtime (every 3 sec)
  useEffect(() => {
    if (!ticketId || isNaN(ticketId)) return;

    const interval = setInterval(() => {
      loadMessages();
    }, 3000);

    return () => clearInterval(interval);
  }, [ticketId]);

  const sendMessage = async () => {
    if (!text.trim()) return;

    try {
      await axiosAuth.post(`/api/tickets/${ticketId}/messages`, {
        sender: "agent",
        body: text,
      });

      setText("");
      await loadMessages();
    } catch (e) {
      alert("Send message error");
    }
  };

  const bubbleStyle = (sender) => {
    // ✅ AI = Purple
    if (sender === "AI")
      return "bg-purple-600/20 border border-purple-400/30 text-purple-50";

    // ✅ Agent = Blue
    if (sender === "AGENT")
      return "bg-blue-600/20 border border-blue-400/30 text-blue-50";

    // ✅ Customer = Green
    return "bg-green-600/20 border border-green-400/30 text-green-50";
  };

  const alignStyle = (sender) => {
    if (sender === "CUSTOMER") return "justify-start";
    return "justify-end";
  };

  return (
    <div className="h-[calc(100vh-30px)] w-full p-4">
      <div className="h-full bg-[#0B1220] rounded-2xl border border-white/10 shadow-xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-white font-semibold text-lg">Ticket Chat</h2>
            <p className="text-white/50 text-xs">
              Ticket ID: {ticketId}
            </p>
          </div>
        </div>

        {/* Messages */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto p-4 space-y-3"
        >
          {loading && (
            <p className="text-white/60 text-sm">Loading messages...</p>
          )}

          {error && (
            <p className="text-red-400 text-sm font-medium">{error}</p>
          )}

          {!loading && !error && messages.length === 0 && (
            <p className="text-white/50 text-sm">No messages yet.</p>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${alignStyle(m.sender)} w-full`}
            >
              <div className={`max-w-[75%] px-3 py-2 rounded-xl ${bubbleStyle(m.sender)}`}>
                <div className="text-[11px] opacity-70 mb-1 flex gap-2">
                  <span className="font-semibold">{m.sender}</span>
                  {m.aiGenerated && (
                    <span className="text-purple-300">(AI)</span>
                  )}
                </div>

                <p className="text-sm whitespace-pre-wrap">{m.body}</p>

                <div className="text-[10px] opacity-50 mt-1">
                  {m.createdAt ? new Date(m.createdAt).toLocaleString() : ""}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Input */}
        <div className="p-3 border-t border-white/10 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type reply..."
            className="flex-1 bg-white/5 text-white border border-white/10 rounded-xl px-3 py-2 outline-none"
            onKeyDown={(e) => {
              if (e.key === "Enter") sendMessage();
            }}
          />

          <button
            onClick={sendMessage}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  );
}