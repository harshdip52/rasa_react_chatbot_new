import { useEffect, useRef, useState } from "react";
import { v4 as uuidv4 } from "uuid";

const RASA_URL = import.meta.env.VITE_RASA_URL || "http://localhost:5005";

export default function Chat() {
  const [messages, setMessages] = useState([
    { from: "bot", text: "👋 Hi! I’m LeadBot. How can I help you today?" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef(null);
  const senderIdRef = useRef(localStorage.getItem("rasa_sender_id") || uuidv4());

  useEffect(() => {
    localStorage.setItem("rasa_sender_id", senderIdRef.current);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text) return;

    setMessages((m) => [...m, { from: "user", text }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch(`${RASA_URL}/webhooks/rest/webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender: senderIdRef.current,
          message: text,
        }),
      });
      const data = await res.json();

      const rendered = data.flatMap((item) => {
        const out = [];
        if (item.text) out.push({ from: "bot", text: item.text });
        if (item.image) out.push({ from: "bot", image: item.image });
        if (item.buttons)
          out.push({
            from: "bot",
            buttons: item.buttons.map((b) => ({
              title: b.title,
              payload: b.payload,
            })),
          });
        return out;
      });

      setMessages((m) => [...m, ...rendered]);
    } catch (e) {
      setMessages((m) => [
        ...m,
        { from: "bot", text: "⚠️ Could not connect to Rasa server." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickReply = async (payload) => {
    setInput(payload);
    await new Promise((r) => setTimeout(r, 0));
    sendMessage();
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-white flex items-center justify-center">
              <span className="text-2xl">🤖</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold leading-tight">LeadBot</h2>
              <p className="text-xs text-purple-100">🟢 Online Now</p>
            </div>
          </div>
          <span className="text-xl font-light opacity-80">⋮</span>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white p-4 overflow-y-auto space-y-3">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex ${m.from === "user" ? "justify-end" : "justify-start"}`}
            >
              {m.from === "bot" && (
                <div className="w-8 h-8 mr-2 flex-shrink-0">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 text-white rounded-full flex items-center justify-center">
                    <span className="text-sm">🤖</span>
                  </div>
                </div>
              )}
              <div
                className={`px-4 py-2 rounded-2xl text-sm shadow-sm ${
                  m.from === "user"
                    ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white rounded-br-none"
                    : "bg-gray-100 text-gray-800 rounded-bl-none"
                }`}
                style={{ maxWidth: "75%" }}
              >
                {m.text && <div className="whitespace-pre-wrap">{m.text}</div>}
                {m.image && (
                  <img
                    src={m.image}
                    alt="bot"
                    className="rounded-xl mt-2 max-h-52 object-contain"
                  />
                )}
                {m.buttons && (
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {m.buttons.map((b, idx) => (
                      <button
                        key={idx}
                        className="text-sm px-3 py-1 rounded-full border border-purple-400 text-purple-600 hover:bg-purple-600 hover:text-white transition"
                        onClick={() => handleQuickReply(b.payload)}
                      >
                        {b.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="px-4 py-2 bg-gray-100 text-gray-600 rounded-2xl shadow-sm">
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
                <span className="typing-dot"></span>
              </div>
            </div>
          )}

          <div ref={chatEndRef}></div>
        </div>

        {/* Input Area */}
        <div className="p-3 border-t bg-gray-50 flex items-center gap-2">
          <input
            className="flex-1 border border-gray-300 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
            placeholder="Reply to LeadBot..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
          />
          <button
            className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-4 py-2 rounded-full hover:opacity-90 transition disabled:opacity-50"
            onClick={sendMessage}
            disabled={loading}
          >
            ➤
          </button>
        </div>
      </div>

      {/* Typing dots animation */}
      <style>{`
        .typing-dot {
          display: inline-block;
          width: 6px;
          height: 6px;
          background: #888;
          border-radius: 50%;
          margin-right: 3px;
          animation: blink 1.4s infinite both;
        }
        .typing-dot:nth-child(2) { animation-delay: 0.2s; }
        .typing-dot:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink {
          0%, 80%, 100% { opacity: 0; }
          40% { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
