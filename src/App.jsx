import React, { useState, useRef, useEffect } from "react";
import "./App.css";

const App = () => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [speakingIndex, setSpeakingIndex] = useState(null);
  const [showScreenshotOptions, setShowScreenshotOptions] = useState(false);
  const screenshotRef = useRef(null);

  const getAIResponse = (userMessage) => {
    if (userMessage.toLowerCase().includes("hello")) {
      return "Hello! How can I help you today?";
    } else if (userMessage.toLowerCase().includes("who are you")) {
      return "I’m your AI Assistant, here to help you with anything you need!";
    } else if (userMessage.toLowerCase().includes("time")) {
      return `The current time is ${new Date().toLocaleTimeString()}`;
    }
    return "That’s interesting! Can you tell me more?";
  };

  // 📢 Text-to-speech
  const speakText = (text, index) => {
    if (speakingIndex === index) {
      speechSynthesis.cancel();
      setSpeakingIndex(null);
    } else {
      speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.onend = () => setSpeakingIndex(null);
      speechSynthesis.speak(utterance);
      setSpeakingIndex(index);
    }
  };

  // 📩 Send message
  const handleSend = () => {
    if (input.trim() === "") return;
    const userMessage = { text: input, sender: "user" };
    setMessages((prev) => [...prev, userMessage]);

    setTimeout(() => {
      const aiText = getAIResponse(input);
      const aiMessage = { text: aiText, sender: "ai" };
      setMessages((prev) => [...prev, aiMessage]);
    }, 800);

    setInput("");
  };

  // 📷 Screenshot Options
  const handleScreenshotOption = (option) => {
    setShowScreenshotOptions(false);
    if (option === "take") {
      setMessages((prev) => [...prev, { text: "📸 Screenshot captured!", sender: "ai" }]);
    } else if (option === "upload") {
      document.getElementById("screenshotUpload").click();
    }
  };

  // 🎤 Voice Recognition
  const handleMicClick = () => {
    if (!("webkitSpeechRecognition" in window)) {
      setMessages((prev) => [...prev, { text: "⚠️ Speech recognition not supported", sender: "ai" }]);
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.start();

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      const userMessage = { text: transcript, sender: "user" };
      setMessages((prev) => [...prev, userMessage]);

      setTimeout(() => {
        const aiText = getAIResponse(transcript);
        const aiMessage = { text: aiText, sender: "ai" };
        setMessages((prev) => [...prev, aiMessage]);
      }, 800);
    };
  };

  useEffect(() => {
    if (!showScreenshotOptions) return;
    const handleClickOutside = (event) => {
      if (screenshotRef.current && !screenshotRef.current.contains(event.target)) {
        setShowScreenshotOptions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showScreenshotOptions]);

  return (
    <div className="chat-container">
      {/* Navbar */}
      <div className="chat-header">
        <div className="header-left">
          <img src="Nehru Groups.jpg" alt="Bot" className="bot-logo" />
          <span className="header-title">NEHRU GROUP OF INSTITUTIONS</span>
        </div>
      </div>

      {/* Chat Body */}
      <div className="chat-body">
        {messages.length === 0 ? (
          <div className="welcome-message"></div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`chat-message ${msg.sender}`}>
              {msg.text}
              {msg.sender === "ai" && (
                <button
                  className={`speak-btn ${speakingIndex === i ? "speaking" : ""}`}
                  onClick={() => speakText(msg.text, i)}
                >
                  <img src="read.png" alt="Read" className="read-photo" />
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Input Bar */}
      <div className="chat-input">
        <div className="input-wrapper">
          {/* Camera Upload */}
          <button className="icon-btn" onClick={() => document.getElementById("fileUpload").click()}>
            <img src="camera.png" alt="Camera" />
          </button>
          <input
            type="file"
            id="fileUpload"
            style={{ display: "none" }}
            onChange={(e) =>
              e.target.files[0] &&
              setMessages((prev) => [...prev, { text: ` File uploaded: ${e.target.files[0].name}`, sender: "ai" }])
            }
          />

          {/* Mic Button */}
          <button className="icon-btn" onClick={handleMicClick}>
            <img src="mic.png" alt="Mic" />
          </button>

          {/* Screenshot Button */}
          <div className="screenshot-wrapper">
            <button className="icon-btn" onClick={() => setShowScreenshotOptions(!showScreenshotOptions)}>
              <img src="screenshot.png" alt="Screenshot" />
            </button>
            {showScreenshotOptions && (
              <div className="screenshot-options" ref={screenshotRef}>
                <button onClick={() => handleScreenshotOption("take")}> Take Screenshot</button>
                <button onClick={() => handleScreenshotOption("upload")}>Upload Screenshot</button>
                <input
                  type="file"
                  id="screenshotUpload"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) =>
                    e.target.files[0] &&
                    setMessages((prev) => [
                      ...prev,
                      { text: ` Screenshot uploaded: ${e.target.files[0].name}`, sender: "ai" },
                    ])
                  }
                />
              </div>
            )}
          </div>

          {/* Text Input */}
          <input
            type="text"
            placeholder="Ask about NGI"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />

          {/* Send Button */}
          <button className={`send-btn ${input.trim() !== "" ? "active" : ""}`} onClick={handleSend}>
            <img src="send.png" alt="Send" />
          </button>
        </div>
      </div>

      {/* Footer */}
    {/* Footer */}
<footer className="chat-footer">
  <button className="footer-btn">
    <img src="ngi.png" alt="NGI" className="footer-icon" />
  </button>
  <button className="footer-btn">
    <img src="ncm.png" alt="NCM" className="footer-icon" />
  </button>
  <button className="footer-btn">
    <img src="nit.png" alt="NIT" className="footer-icon" />
  </button>
</footer>

    </div>
  );
};

export default App;
