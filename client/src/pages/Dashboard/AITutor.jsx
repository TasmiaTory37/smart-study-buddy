import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiArrowUp,
  FiBookOpen,
  FiClock,
  FiFileText,
  FiMessageCircle,
  FiPlus,
  FiSend,
  FiSidebar,
  FiTrash2,
  FiZap,
} from "react-icons/fi";

const suggestions = [
  "Explain this topic in simple terms",
  "Create a quiz from my notes",
  "Give me a real-world example",
  "Help me understand this concept",
];

const previousChats = [
  {
    id: 1,
    title: "React Hooks explained",
    time: "Today",
  },
  {
    id: 2,
    title: "Database normalization",
    time: "Yesterday",
  },
  {
    id: 3,
    title: "Binary tree concepts",
    time: "2 days ago",
  },
];

const AITutor = () => {
  const [message, setMessage] = useState("");
  const [chatOpen, setChatOpen] = useState(true);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!message.trim()) return;

    console.log("Message:", message);
    setMessage("");
  };

  return (
    <div className="mx-auto w-full max-w-7xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
      >
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-white shadow-lg shadow-[#6C63FF]/20">
              <FiZap size={19} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                AI Tutor
              </h1>

              <p className="text-xs text-[var(--text-muted)]">
                Your personal AI-powered study partner
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="flex w-fit items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--bg-card-hover)]"
        >
          <FiPlus size={17} />
          New Chat
        </button>
      </motion.div>

      <div className="grid min-h-[calc(100vh-12rem)] grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] lg:grid-cols-[260px_1fr]">
        {/* Chat History */}
        {chatOpen && (
          <aside className="hidden border-r border-[var(--border-color)] lg:block">
            <div className="flex h-full flex-col">
              <div className="border-b border-[var(--border-color)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Recent chats
                </p>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto p-3">
                {previousChats.map((chat) => (
                  <button
                    key={chat.id}
                    type="button"
                    className="w-full rounded-xl p-3 text-left transition hover:bg-[var(--bg-card-hover)]"
                  >
                    <div className="flex items-start gap-3">
                      <FiMessageCircle
                        size={16}
                        className="mt-0.5 shrink-0 text-[var(--text-muted)]"
                      />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {chat.title}
                        </p>

                        <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                          {chat.time}
                        </p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="border-t border-[var(--border-color)] p-3">
                <button className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10">
                  <FiTrash2 size={16} />
                  Clear history
                </button>
              </div>
            </div>
          </aside>
        )}

        {/* Chat Area */}
        <section className="flex min-h-[650px] flex-col">
          {/* Chat Header */}
          <div className="flex h-16 items-center justify-between border-b border-[var(--border-color)] px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
                <FiMessageCircle size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold">AI Study Buddy</p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-[var(--text-muted)]">
                    Ready to help
                  </span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setChatOpen((prev) => !prev)}
              className="hidden h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] lg:flex"
            >
              <FiSidebar size={17} />
            </button>
          </div>

          {/* Messages */}
          <div className="flex flex-1 flex-col items-center justify-center px-5 py-10 sm:px-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-2xl text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#6C63FF] to-[#00D1FF] text-white shadow-xl shadow-[#6C63FF]/20">
                <FiZap size={27} />
              </div>

              <h2 className="mt-6 text-2xl font-bold">
                What would you like to learn?
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-[var(--text-muted)]">
                Ask me anything about your study materials. I can explain
                concepts, create quizzes, summarize notes, and help you
                practice.
              </p>

              {/* Suggestions */}
              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setMessage(item)}
                    className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-left text-xs font-medium transition hover:-translate-y-0.5 hover:border-[#6C63FF]/30 hover:bg-[var(--bg-card-hover)]"
                  >
                    <FiArrowUp
                      size={14}
                      className="rotate-45 text-[#8B83FF]"
                    />

                    <span>{item}</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Input */}
          <div className="border-t border-[var(--border-color)] p-4 sm:p-5">
            <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
              <div className="relative rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 transition focus-within:border-[#6C63FF]/40 focus-within:ring-4 focus-within:ring-[#6C63FF]/10">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={2}
                  placeholder="Ask your AI tutor anything..."
                  className="w-full resize-none bg-transparent px-3 py-2 pr-12 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                />

                <button
                  type="submit"
                  disabled={!message.trim()}
                  className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--primary)] text-white transition hover:bg-[var(--primary-hover)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <FiSend size={16} />
                </button>
              </div>

              <p className="mt-2 text-center text-[10px] text-[var(--text-muted)]">
                AI can make mistakes. Always verify important information.
              </p>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AITutor;