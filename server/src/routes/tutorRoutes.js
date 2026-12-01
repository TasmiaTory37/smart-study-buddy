import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import Chat from "../models/Chat.js";
import Material from "../models/Material.js";
import { generateTutorReply } from "../services/aiService.js";
import {
  formatRelativeTime,
  recordStudyActivity,
} from "../utils/studyStats.js";

const router = Router();

router.use(requireAuth);

function serializeChatSummary(chat) {
  return {
    id: chat._id,
    title: chat.title,
    materialId: chat.materialId,
    time: formatRelativeTime(chat.updatedAt),
    messageCount: chat.messages.length,
    updatedAt: chat.updatedAt,
  };
}

function serializeChatFull(chat) {
  return {
    id: chat._id,
    title: chat.title,
    materialId: chat.materialId,
    time: formatRelativeTime(chat.updatedAt),
    messages: chat.messages.map((m) => ({
      id: m._id,
      role: m.role,
      content: m.content,
      source: m.source,
      createdAt: m.createdAt,
    })),
  };
}

/**
 * List recent AI tutor chats for the user.
 */
router.get("/chats", async (req, res, next) => {
  try {
    const chats = await Chat.find({ userId: req.user._id }).sort({
      updatedAt: -1,
    });
    res.json({ chats: chats.map(serializeChatSummary) });
  } catch (error) {
    next(error);
  }
});

/**
 * Create a new AI tutor chat session (optionally with an initial prompt).
 */
router.post("/chats", async (req, res, next) => {
  try {
    const { title, materialId = null, message = "" } = req.body || {};

    let material = null;
    if (materialId) {
      material = await Material.findOne({
        _id: materialId,
        userId: req.user._id,
      });
    }

    const cleanMessage = String(message).trim();
    const initialTitle =
      (typeof title === "string" && title.trim()) ||
      (cleanMessage
        ? cleanMessage.slice(0, 48) + (cleanMessage.length > 48 ? "..." : "")
        : material
          ? `${material.title} Tutor`
          : "New Study Chat");

    const chat = await Chat.create({
      userId: req.user._id,
      materialId: material?._id || null,
      title: initialTitle,
      messages: [],
    });

    if (cleanMessage) {
      chat.messages.push({
        role: "user",
        content: cleanMessage,
        source: "user",
      });

      const reply = await generateTutorReply({
        userMessage: cleanMessage,
        history: [],
        material,
      });

      chat.messages.push({
        role: "assistant",
        content: reply.content,
        source: reply.source,
      });

      await chat.save();

      await recordStudyActivity({
        user: req.user,
        type: "tutor",
        icon: "✨",
        title: `Asked AI Tutor: ${initialTitle}`,
        badge: "Solved",
        durationMinutes: 5,
      });
    }

    res.status(201).json({ chat: serializeChatFull(chat) });
  } catch (error) {
    next(error);
  }
});

/**
 * Get a full chat session with messages.
 */
router.get("/chats/:id", async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found." });
    }
    res.json({ chat: serializeChatFull(chat) });
  } catch (error) {
    next(error);
  }
});

/**
 * Send a message inside an existing chat session and get AI tutor response.
 */
router.post("/chats/:id/messages", async (req, res, next) => {
  try {
    const chat = await Chat.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!chat) {
      return res.status(404).json({ message: "Chat not found." });
    }

    const userText = String(req.body?.message || "").trim();
    if (!userText) {
      return res.status(400).json({ message: "Message cannot be empty." });
    }

    const materialId = req.body?.materialId || chat.materialId;
    let material = null;
    if (materialId) {
      material = await Material.findOne({
        _id: materialId,
        userId: req.user._id,
      });
      if (material && !chat.materialId) {
        chat.materialId = material._id;
      }
    }

    const priorHistory = chat.messages.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    chat.messages.push({
      role: "user",
      content: userText,
      source: "user",
    });

    if (chat.title === "New Study Chat") {
      chat.title =
        userText.slice(0, 48) + (userText.length > 48 ? "..." : "");
    }

    const reply = await generateTutorReply({
      userMessage: userText,
      history: priorHistory,
      material,
    });

    chat.messages.push({
      role: "assistant",
      content: reply.content,
      source: reply.source,
    });

    await chat.save();

    await recordStudyActivity({
      user: req.user,
      type: "tutor",
      icon: "✨",
      title: `AI Tutor: ${chat.title}`,
      badge: "Solved",
      durationMinutes: 3,
      countAsSession: priorHistory.length === 0,
    });

    res.json({
      chat: serializeChatFull(chat),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Delete a single chat.
 */
router.delete("/chats/:id", async (req, res, next) => {
  try {
    const deleted = await Chat.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Chat not found." });
    }
    res.json({ message: "Chat deleted." });
  } catch (error) {
    next(error);
  }
});

/**
 * Clear all tutor chat history for the authenticated user.
 */
router.delete("/chats", async (req, res, next) => {
  try {
    await Chat.deleteMany({ userId: req.user._id });
    res.json({ message: "Chat history cleared." });
  } catch (error) {
    next(error);
  }
});

export default router;

