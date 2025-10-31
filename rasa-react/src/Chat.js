import { v4 as uuidv4 } from "https://cdn.skypack.dev/uuid";

export default function Chat() {
  const container = document.createElement("div");
  container.className = "chat-container";

  const chatBox = document.createElement("div");
  chatBox.className = "chat-box";
  container.appendChild(chatBox);

  const inputContainer = document.createElement("div");
  inputContainer.className = "input-container";
  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "Type your message...";
  const button = document.createElement("button");
  button.textContent = "Send";
  inputContainer.appendChild(input);
  inputContainer.appendChild(button);
  container.appendChild(inputContainer);

  const senderId = localStorage.getItem("rasa_sender_id") || uuidv4();
  localStorage.setItem("rasa_sender_id", senderId);
  const RASA_URL = "http://localhost:5005";

  function addMessage(text, from = "bot") {
    const msg = document.createElement("div");
    msg.className = from === "user" ? "msg user" : "msg bot";
    msg.textContent = text;
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
  }

  async function sendMessage() {
    const text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";

    try {
      const res = await fetch(`${RASA_URL}/webhooks/rest/webhook`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sender: senderId, message: text }),
      });
      const data = await res.json();
      data.forEach((item) => {
        if (item.text) addMessage(item.text, "bot");
      });
    } catch (err) {
      addMessage("⚠️ Cannot connect to Rasa server.", "bot");
    }
  }

  button.addEventListener("click", sendMessage);
  input.addEventListener("keydown", (e) => e.key === "Enter" && sendMessage());

  addMessage("Hi! I’m your Rasa assistant. How can I help you?");
  return container;
}
