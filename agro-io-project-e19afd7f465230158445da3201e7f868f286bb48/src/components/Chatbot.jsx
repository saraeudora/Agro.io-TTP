import { useState } from "react";
import axios from "axios";

function Chatbot() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      sender: "bot",
      text: "👋 Hello! I'm Agro.io AI Assistant. Ask me anything about crops, irrigation, or your farm."
    }
  ]);

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      sender: "user",
      text: message
    };

    setMessages((prev) => [...prev, userMessage]);

    try {
      const response = await axios.post(
        "http://127.0.0.1:8000/chat",
        {
          message: message
        }
      );

      const botMessage = {
        sender: "bot",
        text: response.data.reply
      };

      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const botMessage = {
        sender: "bot",
        text: "⚠️ AI server is not available."
      };

      setMessages((prev) => [...prev, botMessage]);
    }

    setMessage("");
  };

  return (
    <div style={{
      width: "350px",
      border: "1px solid #ccc",
      borderRadius: "10px",
      padding: "15px",
      background: "#fff"
    }}>

      <h3>🌱 Agro.io AI Assistant</h3>

      <div
        style={{
          height: "300px",
          overflowY: "auto",
          border: "1px solid #ddd",
          padding: "10px",
          marginBottom: "10px"
        }}
      >
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              textAlign: msg.sender === "user" ? "right" : "left",
              marginBottom: "10px"
            }}
          >
            <strong>
              {msg.sender === "user" ? "You" : "AI"}:
            </strong>
            <br />
            {msg.text}
          </div>
        ))}
      </div>

      <input
        type="text"
        value={message}
        placeholder="Ask something..."
        onChange={(e) => setMessage(e.target.value)}
        style={{
          width: "75%",
          padding: "8px"
        }}
      />

      <button
        onClick={sendMessage}
        style={{
          marginLeft: "10px",
          padding: "8px"
        }}
      >
        Send
      </button>

    </div>
  );
}

export default Chatbot;