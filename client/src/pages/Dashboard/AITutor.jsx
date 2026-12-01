import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FiArrowUp,
  FiBookOpen,
  FiCheck,
  FiCopy,
  FiMessageCircle,
  FiPlus,
  FiSend,
  FiSidebar,
  FiTarget,
  FiTrash2,
  FiZap,
} from "react-icons/fi";
import api from "../../services/api";

const suggestions = [
  "Explain this topic in simple terms",
  "Create a quiz from my notes",
  "Give me a real-world example",
  "Help me understand this concept",
];

function renderFormattedText(text = "") {
  const lines = text.split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <span key={lineIdx}>
        {parts.map((part, partIdx) => {
          if (part.startsWith("**") && part.endsWith("**")) {
            return (
              <strong key={partIdx} className="font-semibold">
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`")) {
            return (
              <code
                key={partIdx}
                className="rounded bg-black/20 px-1.5 py-0.5 text-xs"
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <span key={partIdx}>{part}</span>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </span>
    );
  });
}

const AITutor = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialMaterialId = searchParams.get("materialId") || "";

  const [message, setMessage] = useState("");
  const [chatOpen, setChatOpen] = useState(true);
  const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
  const [chats, setChats] = useState([]);
  const [activeChat, setActiveChat] = useState(null);
  const [materials, setMaterials] = useState([]);
  const [selectedMaterialId, setSelectedMaterialId] =
    useState(initialMaterialId);
  const [sending, setSending] = useState(false);
  const [loadingChat, setLoadingChat] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  const fetchChats = async () => {
    try {
      const res = await api.get("/tutor/chats");
      setChats(res.data?.chats || []);
    } catch (err) {
      console.error("Failed to fetch tutor chats:", err);
    }
  };

  useEffect(() => {
    let ignore = false;
    api
      .get("/tutor/chats")
      .then((res) => {
        if (!ignore) setChats(res.data?.chats || []);
      })
      .catch((err) => {
        console.error("Failed to fetch tutor chats:", err);
      });
    api
      .get("/materials")
      .then((res) => {
        if (!ignore) setMaterials(res.data?.materials || []);
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages?.length, sending]);

  const selectedMaterial = materials.find((m) => m.id === selectedMaterialId);

  const handleSelectChat = async (chatId) => {
    setLoadingChat(true);
    setMobileHistoryOpen(false);
    setError("");
    try {
      const res = await api.get(`/tutor/chats/${chatId}`);
      const loaded = res.data?.chat;
      setActiveChat(loaded);
      if (loaded?.materialId) {
        setSelectedMaterialId(loaded.materialId);
      }
    } catch {
      setError("Could not load chat.");
    } finally {
      setLoadingChat(false);
    }
  };

  const handleNewChat = () => {
    setActiveChat(null);
    setMobileHistoryOpen(false);
    setError("");
  };

  const handleClearHistory = async () => {
    try {
      await api.delete("/tutor/chats");
      setChats([]);
      setActiveChat(null);
      setMobileHistoryOpen(false);
    } catch {
      setError("Failed to clear history.");
    }
  };

  const handleDeleteChat = async (e, chatId) => {
    e.stopPropagation();
    try {
      await api.delete(`/tutor/chats/${chatId}`);
      setChats((prev) => prev.filter((c) => c.id !== chatId));
      if (activeChat?.id === chatId) {
        setActiveChat(null);
      }
    } catch {
      setError("Failed to delete chat.");
    }
  };

  const sendMessageText = async (rawText) => {
    const text = rawText.trim();
    if (!text || sending) return;

    setSending(true);
    setError("");
    setMessage("");

    try {
      if (!activeChat) {
        const res = await api.post("/tutor/chats", {
          message: text,
          materialId: selectedMaterialId || null,
        });
        const created = res.data?.chat;
        if (created) {
          setActiveChat(created);
          fetchChats();
        }
      } else {
        const res = await api.post(`/tutor/chats/${activeChat.id}/messages`, {
          message: text,
          materialId: selectedMaterialId || null,
        });
        if (res.data?.chat) {
          setActiveChat(res.data.chat);
          fetchChats();
        }
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to send message to AI Tutor."
      );
      setMessage(text);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessageText(message);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessageText(message);
    }
  };

  const handleCopy = async (msg, key) => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopiedId(key);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleQuizFromTutor = () => {
    const params = new URLSearchParams();
    if (selectedMaterialId) {
      params.set("materialId", selectedMaterialId);
    } else if (activeChat?.title && activeChat.title !== "New Study Chat") {
      params.set("topic", activeChat.title);
    }
    navigate(`/dashboard/quizzes?${params.toString()}`);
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileHistoryOpen((prev) => !prev)}
            className="flex w-fit items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--bg-card-hover)] lg:hidden"
          >
            <FiSidebar size={16} />
            History ({chats.length})
          </button>

          <button
            type="button"
            onClick={handleNewChat}
            className="flex w-fit items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-sm font-medium transition hover:bg-[var(--bg-card-hover)]"
          >
            <FiPlus size={17} />
            New Chat
          </button>
        </div>
      </motion.div>

      <div className="grid min-h-[calc(100vh-12rem)] grid-cols-1 overflow-hidden rounded-3xl border border-[var(--border-color)] bg-[var(--bg-card)] lg:grid-cols-[260px_1fr]">
        {/* Chat History (Desktop + Mobile Toggle) */}
        {(chatOpen || mobileHistoryOpen) && (
          <aside
            className={`${
              mobileHistoryOpen ? "block border-b" : "hidden"
            } ${chatOpen ? "lg:block" : "lg:hidden"} border-r border-[var(--border-color)]`}
          >
            <div className="flex h-full max-h-72 flex-col lg:max-h-none">
              <div className="border-b border-[var(--border-color)] p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Recent chats
                </p>
              </div>

              <div className="flex-1 space-y-1 overflow-y-auto p-3">
                {chats.length > 0 ? (
                  chats.map((chat) => (
                    <div
                      key={chat.id}
                      onClick={() => handleSelectChat(chat.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleSelectChat(chat.id);
                      }}
                      className={`group flex w-full cursor-pointer items-start justify-between gap-2 rounded-xl p-3 text-left transition ${
                        activeChat?.id === chat.id
                          ? "bg-[#6C63FF]/10 text-[var(--primary)]"
                          : "hover:bg-[var(--bg-card-hover)]"
                      }`}
                    >
                      <div className="flex min-w-0 items-start gap-3">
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

                      <button
                        type="button"
                        onClick={(e) => handleDeleteChat(e, chat.id)}
                        aria-label="Delete chat"
                        className="text-[var(--text-muted)] opacity-60 transition hover:text-red-400 group-hover:opacity-100"
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="px-3 py-6 text-center text-xs text-[var(--text-muted)]">
                    No previous chats yet.
                  </p>
                )}
              </div>

              <div className="border-t border-[var(--border-color)] p-3">
                <button
                  type="button"
                  onClick={handleClearHistory}
                  disabled={chats.length === 0}
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-red-400 transition hover:bg-red-500/10 disabled:opacity-40"
                >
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-color)] px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#6C63FF]/10 text-[#8B83FF]">
                <FiMessageCircle size={18} />
              </div>

              <div>
                <p className="text-sm font-semibold">
                  {activeChat?.title || "AI Study Buddy"}
                </p>
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="text-[10px] text-[var(--text-muted)]">
                    {selectedMaterial
                      ? `Context: ${selectedMaterial.title}`
                      : "Ready to help"}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3 py-1.5">
                <FiBookOpen size={14} className="text-[#8B83FF]" />
                <select
                  value={selectedMaterialId}
                  onChange={(e) => setSelectedMaterialId(e.target.value)}
                  className="max-w-[180px] bg-transparent text-xs text-[var(--text-secondary)] outline-none"
                >
                  <option value="">General Study Context</option>
                  {materials.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.title}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={handleQuizFromTutor}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#6C63FF]/30 bg-[#6C63FF]/10 px-3 py-1.5 text-xs font-semibold text-[#9B94FF] transition hover:bg-[#6C63FF]/20"
              >
                <FiTarget size={13} />
                Quiz Me
              </button>

              <button
                type="button"
                onClick={() => setChatOpen((prev) => !prev)}
                className="hidden h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-card-hover)] lg:flex"
              >
                <FiSidebar size={17} />
              </button>
            </div>
          </div>

          {/* Messages */}
          {activeChat?.messages?.length > 0 ? (
            <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-8">
              {loadingChat ? (
                <p className="text-center text-xs text-[var(--text-muted)]">
                  Loading conversation...
                </p>
              ) : (
                activeChat.messages.map((msg, idx) => {
                  const key = msg.id || idx;
                  const isUser = msg.role === "user";
                  return (
                    <div
                      key={key}
                      className={`flex ${
                        isUser ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`group relative max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                          isUser
                            ? "bg-[var(--primary)] text-white"
                            : "border border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-primary)]"
                        }`}
                      >
                        <div>{renderFormattedText(msg.content)}</div>

                        {!isUser && (
                          <div className="mt-2 flex items-center justify-between gap-4 border-t border-[var(--border-color)]/60 pt-1.5 text-[10px] text-[var(--text-muted)]">
                            <span>
                              {msg.source === "gemini"
                                ? "Gemini AI"
                                : "Study Assistant"}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(msg, key)}
                              className="inline-flex items-center gap-1 transition hover:text-[var(--text-primary)]"
                            >
                              {copiedId === key ? (
                                <>
                                  <FiCheck size={11} className="text-emerald-400" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <FiCopy size={11} />
                                  Copy
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {sending && (
                <div className="flex justify-start">
                  <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-xs text-[var(--text-muted)]">
                    Thinking...
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          ) : (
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
                      disabled={sending}
                      onClick={() => sendMessageText(item)}
                      className="flex items-center gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-3 text-left text-xs font-medium transition hover:-translate-y-0.5 hover:border-[#6C63FF]/30 hover:bg-[var(--bg-card-hover)] disabled:opacity-50"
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
          )}

          {/* Input */}
          <div className="border-t border-[var(--border-color)] p-4 sm:p-5">
            {error && (
              <p className="mx-auto mb-2 max-w-3xl text-xs text-red-400">
                {error}
              </p>
            )}
            <form onSubmit={handleSubmit} className="mx-auto max-w-3xl">
              <div className="relative rounded-2xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-2 transition focus-within:border-[#6C63FF]/40 focus-within:ring-4 focus-within:ring-[#6C63FF]/10">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  rows={2}
                  disabled={sending}
                  placeholder="Ask your AI tutor anything..."
                  className="w-full resize-none bg-transparent px-3 py-2 pr-12 text-sm text-[var(--text-primary)] outline-none placeholder:text-[var(--text-muted)]"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || sending}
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
