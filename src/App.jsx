import { useState, useEffect } from "react";

// Typing effect component
const TextTypingEffect = ({
  text,
  typingSpeed = 75,
  pauseDuration = 1500,
  cursorCharacter = "|",
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [showCursor, setShowCursor] = useState(true);

  // Effect for typing animation
  useEffect(() => {
    setDisplayedText("");
    setIsTyping(true);

    let i = 0;
    const typingInterval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(typingInterval);
        setTimeout(() => setIsTyping(false), pauseDuration);
      }
    }, typingSpeed);

    return () => clearInterval(typingInterval);
  }, [text, typingSpeed, pauseDuration]);

  // Blinking cursor effect
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor((prev) => !prev);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);
  

  return (
    <span>
      {displayedText}
      {isTyping && showCursor && (
        <span className="animate-pulse">{cursorCharacter}</span>
      )}
    </span>
  );
};

function App() {
  const [text, setText] = useState("");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [aiReady, setAiReady] = useState(false);

  // Check AI readiness
  useEffect(() => {
    const checkReady = setInterval(() => {
      if (
        window.puter &&
        window.puter.ai &&
        typeof window.puter.ai.chat === "function"
      ) {
        setAiReady(true);
        clearInterval(checkReady);
      }
    }, 300);
    return () => clearInterval(checkReady);
  }, []);

const summarizeText = async () => {
  setLoading(true);
  setSummary("");
  setError("");

  try {
    // Ask AI to summarize in point-wise format
    const response = await window.puter.ai.chat(
      `Please summarize the following text in concise, numbered points:\n\n${text}`
    );
    setSummary(response.message?.content || "No summary returned.");
  } catch (err) {
    setError(err.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
};


  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-purple-900 to-sky-950 flex flex-col items-center justify-center p-6 gap-6">
      {/* Title with Typing Effect */}
      <h1 className="text-6xl sm:text-8xl bg-gradient-to-r from-cyan-300 via-pink-400 to-yellow-300 bg-clip-text text-transparent text-center drop-shadow-[0_0_25px_rgba(255,255,255,0.4)]">
        <TextTypingEffect text="Ai Text Summarizer" />
      </h1>

      {/* AI Status */}
      <div
        className={`px-4 py-1.5 rounded-full text-sm border shadow-md transition ${
          aiReady
            ? "bg-green-500/20 text-green-300 border-green-400/40 animate-pulse"
            : "bg-yellow-500/20 text-yellow-300 border-yellow-400/40"
        }`}
      >
        {aiReady ? "🟢 AI Ready" : "🟡 Waiting for AI..."}
      </div>

      {/* Card Container */}
      <div className="w-full max-w-2xl bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-6 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
        {/* Textarea */}
        <textarea
          className="w-full h-40 p-4 bg-black/30 border border-white/10 rounded-2xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition duration-300 disabled:opacity-50 resize-none shadow-inner"
          placeholder="Paste your text here..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={!aiReady}
        />

        {/* Button */}
        <button
          onClick={summarizeText}
          className="mt-4 px-6 py-3 bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-500 hover:opacity-90 hover:shadow-[0_0_20px_rgba(236,72,153,0.7)] text-white font-semibold rounded-2xl transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          disabled={!aiReady || loading || !text.trim()}
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="animate-spin w-4 h-4 border-2 border-white/30 border-t-white rounded-full"></div>
              Summarizing...
            </div>
          ) : (
            "Summarize"
          )}
        </button>

        {/* Output */}
        <div className="mt-6 space-y-4 text-white">
          {summary && (
            <div className="p-4 bg-gradient-to-r from-green-700/50 to-emerald-600/40 border border-green-400/40 rounded-xl whitespace-pre-wrap shadow-md">
              {summary}
            </div>
          )}

          {error && (
            <div className="p-4 bg-gradient-to-r from-red-800/60 to-red-600/40 text-red-200 border border-red-500/40 rounded-xl shadow-md">
              {error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;