import fs from "node:fs/promises";
import path from "node:path";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";
import { uploadMaterialFile, UPLOADS_DIR } from "../middleware/upload.js";
import Material from "../models/Material.js";
import { extractTextFromFile } from "../utils/fileExtractor.js";
import { generateStudySummary } from "../services/aiService.js";
import {
  formatFileSize,
  formatRelativeTime,
  recordStudyActivity,
} from "../utils/studyStats.js";

const router = Router();

router.use(requireAuth);

function serializeMaterial(material) {
  return {
    id: material._id,
    title: material.title,
    description: material.description,
    type: material.type,
    size: material.size,
    progress: material.progress,
    status: material.status,
    studyMode: material.studyMode,
    icon: material.icon,
    fileUrl: material.fileUrl,
    content: material.content,
    aiSummary: material.aiSummary,
    lastStudied: formatRelativeTime(material.lastStudiedAt || material.createdAt),
    createdAt: material.createdAt,
  };
}

/**
 * List study materials for the authenticated user.
 */
router.get("/", async (req, res, next) => {
  try {
    const { search = "", sort = "recent", mode = "" } = req.query;

    const filter = { userId: req.user._id };
    if (mode && ["normal", "exam", "viva"].includes(String(mode))) {
      filter.studyMode = String(mode);
    }
    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim(), "i");
      filter.$or = [{ title: regex }, { description: regex }];
    }

    const sortSpec =
      sort === "oldest"
        ? { createdAt: 1 }
        : sort === "progress"
          ? { progress: -1, createdAt: -1 }
          : sort === "name"
            ? { title: 1 }
            : { createdAt: -1 };

    const materials = await Material.find(filter)
      .select("-content -aiSummary")
      .sort(sortSpec);

    res.json({
      materials: materials.map(serializeMaterial),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Create a new study material from an uploaded file (PDF/DOC/DOCX) or pasted text.
 */
router.post("/", uploadMaterialFile.single("file"), async (req, res, next) => {
  try {
    const {
      title = "",
      description = "",
      studyMode = "normal",
      content = "",
    } = req.body || {};

    if (!String(title).trim()) {
      return res.status(400).json({ message: "Please enter a material title." });
    }

    const normalizedMode = ["normal", "exam", "viva"].includes(studyMode)
      ? studyMode
      : "normal";

    let type = "TEXT";
    let size = formatFileSize(Buffer.byteLength(String(content), "utf-8"));
    let icon = "📝";
    let fileUrl = null;
    let storedFileName = null;
    let extractedContent = String(content).trim();

    if (req.file) {
      const ext = path
        .extname(req.file.originalname)
        .replace(".", "")
        .toUpperCase();
      type = ["PDF", "DOC", "DOCX"].includes(ext) ? ext : "PDF";
      size = formatFileSize(req.file.size);
      icon = type === "PDF" ? "📄" : "📚";
      storedFileName = req.file.filename;
      fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

      extractedContent = await extractTextFromFile(req.file.path, ext);
    } else if (extractedContent.length < 20) {
      return res.status(400).json({
        message: "Please upload a file or enter at least 20 characters of text.",
      });
    }

    const cleanTitle = String(title).trim();
    const cleanDescription =
      String(description).trim() ||
      (req.file ? "Uploaded study material" : "Pasted study material");

    const aiSummary = await generateStudySummary({
      title: cleanTitle,
      description: cleanDescription,
      content: extractedContent,
      studyMode: normalizedMode,
    });

    const material = await Material.create({
      userId: req.user._id,
      title: cleanTitle,
      description: cleanDescription,
      type,
      size,
      progress: 0,
      status: "AI Ready",
      studyMode: normalizedMode,
      icon,
      fileUrl,
      storedFileName,
      content: extractedContent,
      aiSummary,
      lastStudiedAt: new Date(),
    });

    await recordStudyActivity({
      user: req.user,
      type: "material",
      icon: type === "TEXT" ? "📝" : "📄",
      title: `Added ${cleanTitle}`,
      badge: type,
      durationMinutes: 5,
    });

    res.status(201).json({
      material: serializeMaterial(material),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Get a single study material.
 */
router.get("/:id", async (req, res, next) => {
  try {
    const material = await Material.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!material) {
      return res.status(404).json({ message: "Material not found." });
    }
    res.json({ material: serializeMaterial(material) });
  } catch (error) {
    next(error);
  }
});

/**
 * Update study progress (called on "Continue Studying").
 */
router.patch("/:id/progress", async (req, res, next) => {
  try {
    const material = await Material.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!material) {
      return res.status(404).json({ message: "Material not found." });
    }

    const { progress, increment, durationMinutes = 10 } = req.body || {};
    const safeMinutes = Math.min(
      240,
      Math.max(1, Math.round(Number(durationMinutes) || 10))
    );
    const resolvedIncrement =
      typeof increment === "number" && !Number.isNaN(increment)
        ? Math.max(1, Math.round(increment))
        : Math.min(25, Math.max(5, Math.round(safeMinutes / 2) || 5));

    if (typeof progress === "number" && !Number.isNaN(progress)) {
      material.progress = Math.min(100, Math.max(0, Math.round(progress)));
    } else {
      material.progress = Math.min(
        100,
        (material.progress || 0) + resolvedIncrement
      );
    }

    material.lastStudiedAt = new Date();
    await material.save();

    await recordStudyActivity({
      user: req.user,
      type: "study",
      icon: "📖",
      title: `Studied ${material.title}`,
      badge: `${safeMinutes} min • ${material.progress}%`,
      durationMinutes: safeMinutes,
    });

    res.json({
      material: serializeMaterial(material),
      loggedMinutes: safeMinutes,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Generate or regenerate AI summary for a material.
 */
router.post("/:id/summarize", async (req, res, next) => {
  try {
    const material = await Material.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!material) {
      return res.status(404).json({ message: "Material not found." });
    }

    const requestedMode = req.body?.studyMode;
    if (["normal", "exam", "viva"].includes(requestedMode)) {
      material.studyMode = requestedMode;
    }

    const aiSummary = await generateStudySummary({
      title: material.title,
      description: material.description,
      content: material.content,
      studyMode: material.studyMode,
    });

    material.aiSummary = aiSummary;
    material.status = "AI Ready";
    material.lastStudiedAt = new Date();
    await material.save();

    res.json({ material: serializeMaterial(material) });
  } catch (error) {
    next(error);
  }
});

/**
 * Delete a study material and its stored file if applicable.
 */
router.delete("/:id", async (req, res, next) => {
  try {
    const material = await Material.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!material) {
      return res.status(404).json({ message: "Material not found." });
    }

    if (material.storedFileName) {
      const filePath = path.join(UPLOADS_DIR, material.storedFileName);
      await fs.unlink(filePath).catch(() => {});
    }

    res.json({ message: "Material deleted." });
  } catch (error) {
    next(error);
  }
});

export default router;

