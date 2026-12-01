import fs from "node:fs/promises";
import { createRequire } from "node:module";
import mammoth from "mammoth";

const require = createRequire(import.meta.url);
// Load pdf-parse internal implementation directly to avoid its debug index.js entrypoint
const pdfParse = require("pdf-parse/lib/pdf-parse.js");

const MAX_EXTRACTED_CHARS = 30000;

/**
 * Extract plain text from an uploaded PDF or DOCX document.
 * Returns an empty string for unsupported legacy binary formats or parse failures.
 */
export async function extractTextFromFile(filePath, extension) {
  try {
    const ext = (extension || "").toLowerCase();
    const buffer = await fs.readFile(filePath);

    if (ext === "pdf") {
      const parsed = await pdfParse(buffer);
      return (parsed.text || "").trim().slice(0, MAX_EXTRACTED_CHARS);
    }

    if (ext === "docx") {
      const result = await mammoth.extractRawText({ buffer });
      return (result.value || "").trim().slice(0, MAX_EXTRACTED_CHARS);
    }

    if (ext === "txt" || ext === "md") {
      return buffer.toString("utf-8").trim().slice(0, MAX_EXTRACTED_CHARS);
    }

    return "";
  } catch (error) {
    console.warn("Document text extraction failed:", error.message);
    return "";
  }
}

