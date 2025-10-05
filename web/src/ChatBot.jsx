import { useState, useRef, useEffect } from "react";

function ChatBot({ guests, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: "bot",
      content:
        "👋 Hi! I’m your Apartment Assistant. Ask me about pending, approved, or rejected guests.",
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    },
  ]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = (e) => {
    e.preventDefault();

    if (!input.trim()) return;
    const time = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    const userMsg = { role: "user", content: input, time };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    const text = input.toLowerCase();
    let reply =
      "🤔 Sorry, I didn’t understand. Try 'pending guests' or 'approved guests'.";

    if (text.includes("pending")) {
      const pending = guests.filter((g) => g.status === "Pending").length;
      reply = `📌 You currently have ${pending} pending guest(s).`;
    } else if (text.includes("approved")) {
      const approved = guests.filter((g) => g.status === "Approved").length;
      reply = `✅ You currently have ${approved} approved guest(s).`;
    } else if (text.includes("rejected")) {
      const rejected = guests.filter((g) => g.status === "Rejected").length;
      reply = `❌ You currently have ${rejected} rejected guest(s).`;
    }

    setTimeout(() => {
      const botMsg = {
        role: "bot",
        content: reply,
        time: new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
      setMessages((prev) => [...prev, botMsg]);
      setIsTyping(false);
    }, 800);

    setInput("");
  };

  return (
    <div className="flex flex-col h-full w-full">
      {/* Header */}
      <div className="flex items-center justify-between bg-green-600 text-white px-3 py-2 rounded-t-xl shadow">
        <h2 className="font-semibold text-sm">Apartment ChatBot</h2>
        <button
          onClick={onClose}
          className="text-lg font-bold px-2 hover:text-gray-200"
        >
          ✖
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-gray-50 text-sm">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`flex flex-col max-w-[75%] ${
              msg.role === "user" ? "ml-auto items-end" : "items-start"
            }`}
          >
            <div
              className={`px-3 py-2 rounded-2xl shadow ${
                msg.role === "user"
                  ? "bg-green-500 text-white rounded-br-none"
                  : "bg-gray-200 text-gray-800 rounded-bl-none"
              }`}
            >
              {msg.content}
            </div>
            <span className="text-xs text-gray-400">{msg.time}</span>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center text-gray-500 text-xs">
            <span className="animate-pulse">Bot is typing...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="flex items-center border-t p-2 bg-white rounded-b-xl"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a message..."
          className="flex-1 border rounded-full px-4 py-2 mr-2 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded-full hover:bg-green-700"
        >
          ➤
        </button>
      </form>
    </div>
  );
}

export default ChatBot;
